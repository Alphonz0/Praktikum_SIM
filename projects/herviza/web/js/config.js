// Konfigurasi Supabase StaySync.
// Isi dengan Project URL dan kunci anon/publishable dari
// Supabase > Project Settings > API. Kunci publishable memang untuk frontend;
// JANGAN pernah menaruh kunci service_role di file ini.
export const SUPABASE_URL = 'https://puqiasyzpezccvpitgxj.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_4GM7_5CBxiY9dXLyZ5cowQ_hdWyCNQ6';

// Identitas administrator (data publik, BUKAN rahasia).
// Kata sandi TIDAK pernah disimpan di sini ΓÇö hanya di Supabase Auth.
export const ADMIN_EMAIL = 'aufanoorfalah@gmail.com';
export const ADMIN_NAME = 'Aufa Nur Falah';

// Opsional: alamat Edge Function iCal setelah di-deploy, contoh
// 'https://<ref>.supabase.co/functions/v1/ical'. Dipakai sebagai proxy
// agar feed .ics dari OTA bisa diambil tanpa terhalang CORS.
export const ICAL_PROXY_URL = '';

// Opsional: alamat Edge Function AI Assistant setelah di-deploy, contoh
// 'https://puqiasyzpezccvpitgxj.supabase.co/functions/v1/ai-assistant'.
// API key AI (GEMINI_API_KEY / OPENAI_API_KEY) disimpan aman di Supabase
// Secrets, TIDAK pernah di file frontend ini.
export const AI_ASSISTANT_URL = '';
