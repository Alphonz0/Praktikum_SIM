/**
 * StaySync ΓÇö Edge Function AI Assistant (Supabase / Deno).
 *
 * Mengambil konteks bisnis aktual langsung dari database Supabase milik
 * pengguna yang terautentikasi (RLS via JWT pengguna), lalu meneruskan
 * pertanyaan operasional ke Gemini API atau OpenAI API menggunakan secret
 * server (GEMINI_API_KEY / OPENAI_API_KEY).
 *
 * Secrets yang perlu diset di Supabase:
 *   supabase secrets set GEMINI_API_KEY=...
 *   (atau OPENAI_API_KEY=...)
 *
 * Deploy:
 *   supabase functions deploy ai-assistant
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }
  if (req.method !== 'POST') {
    return json({ ok: false, error: 'Metode harus POST.' }, 405);
  }

  const authHeader = req.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return json({ ok: false, error: 'Autentikasi dibutuhkan.' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
  if (!supabaseUrl || !supabaseAnonKey) {
    return json({ ok: false, error: 'Konfigurasi Supabase server belum lengkap.' }, 500);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userData?.user) {
    return json({ ok: false, error: 'Sesi tidak valid atau kedaluwarsa.' }, 401);
  }

  let body: { question?: string; clientContext?: Record<string, unknown> } = {};
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: 'Body JSON tidak valid.' }, 400);
  }

  const question = String(body.question || '').trim();
  if (!question || question.length > 1000) {
    return json({ ok: false, error: 'Pertanyaan wajib diisi (maks 1000 karakter).' }, 400);
  }

  // Ambil konteks aktual dari database (RLS otomatis membatasi ke owner_id = auth.uid())
  const [resQ, roomQ, payQ, campQ] = await Promise.all([
    supabase.from('reservations').select('id,guest,room_type,check_in,check_out,source,payment,status,total,promo_code'),
    supabase.from('rooms').select('id,number,status,room_types(name,price_idr,capacity)'),
    supabase.from('payments').select('id,code,guest,method,amount,status,paid_date'),
    supabase.from('campaigns').select('id,name,code,status,usage_count'),
  ]);

  const dbContext = {
    userEmail: userData.user.email,
    reservations: resQ.data || [],
    rooms: roomQ.data || [],
    payments: payQ.data || [],
    campaigns: campQ.data || [],
    fallbackClientContext: body.clientContext || null,
  };

  const geminiKey = Deno.env.get('GEMINI_API_KEY') || '';
  const openaiKey = Deno.env.get('OPENAI_API_KEY') || '';

  if (!geminiKey && !openaiKey) {
    return json({
      ok: false,
      code: 'AI_KEY_MISSING',
      error: 'GEMINI_API_KEY atau OPENAI_API_KEY belum dikonfigurasi di Supabase Secrets.',
    }, 503);
  }

  const systemPrompt =
    'Anda adalah StaySync AI Assistant untuk manajemen operasional homestay/hotel. ' +
    'Jawab dalam Bahasa Indonesia yang ringkas, profesional, dan akurat. ' +
    'ATURAN KETAT: Gunakan HANYA angka dan fakta dari KONTEKS DATA AKTUAL di bawah ini. ' +
    'JANGAN PERNAH mengarang atau memperkirakan statistik yang tidak ada di data. ' +
    'Bila data kosong atau 0, katakan apa adanya dan berikan rekomendasi operasional yang relevan.';

  const userPrompt = `KONTEKS DATA AKTUAL:\n${JSON.stringify(dbContext)}\n\nPERTANYAAN PENGGUNA:\n${question}`;

  try {
    if (geminiKey) {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 600 },
          }),
        },
      );
      const out = await resp.json();
      const answer = out?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!resp.ok || !answer) {
        return json({ ok: false, error: 'Gagal memanggil Gemini API.' }, 502);
      }
      return json({ ok: true, provider: 'gemini', answer });
    }

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.3,
        max_tokens: 600,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    const out = await resp.json();
    const answer = out?.choices?.[0]?.message?.content || '';
    if (!resp.ok || !answer) {
      return json({ ok: false, error: 'Gagal memanggil OpenAI API.' }, 502);
    }
    return json({ ok: true, provider: 'openai', answer });
  } catch (err) {
    return json({ ok: false, error: err instanceof Error ? err.message : 'Kesalahan jaringan AI.' }, 500);
  }
});
