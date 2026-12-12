// Konfigurasi Supabase StaySync.
// Kunci publishable memang untuk frontend (dari Supabase via Vercel Marketplace);
// JANGAN pernah menaruh kunci service_role di file ini.
// Sumber env: Vercel project praktikum_sim-aufa (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY).
export const SUPABASE_URL = 'https://kfvekizmygcpkajaarmn.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_92GaMYMoXzJBR6_0Tuoiig_vmvL-zQa';

// Identitas administrator (data publik, BUKAN rahasia).
// Kata sandi TIDAK pernah disimpan di sini — hanya di Supabase Auth.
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
