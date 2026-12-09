/* ==========================================================================
   StaySync — Autentikasi
   Sumber kebenaran: Supabase Auth (hash kata sandi di server, sesi di
   localStorage bawaan Supabase, RLS membatasi data per pengguna).
   Mode demo sengaja eksplisit: hanya untuk mencoba di perangkat sendiri,
   tidak aman untuk data produksi dan tidak sinkron ke server.
   ========================================================================== */
import { supabase, configured, ADMIN_EMAIL, ADMIN_NAME } from './supabase-client.js';

export { ADMIN_EMAIL, ADMIN_NAME };

const DEMO_KEY = 'staysync.demo';

export function isConfigured() { return configured && !!supabase; }
export function isDemo() {
  try { return window.localStorage.getItem(DEMO_KEY) === '1'; } catch (e) { return false; }
}
export function enterDemo() {
  try { window.localStorage.setItem(DEMO_KEY, '1'); } catch (e) { /* abaikan */ }
}
export function exitDemo() {
  try { window.localStorage.removeItem(DEMO_KEY); } catch (e) { /* abaikan */ }
}

export async function getSession() {
  if (!isConfigured()) return null;
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data || !data.session) return null;
    return data.session;
  } catch (e) { return null; }
}

export async function signIn(email, password) {
  if (!isConfigured()) return { ok: false, error: 'Supabase belum dikonfigurasi.' };
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) return { ok: false, error: 'Email dan kata sandi wajib diisi.' };
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) return { ok: false, error: 'Email atau kata sandi salah.' };
    exitDemo();
    return { ok: true, user: data.user };
  } catch (e) { return { ok: false, error: 'Jaringan tidak tersedia. Coba lagi.' }; }
}

export async function signOut() {
  exitDemo();
  if (!isConfigured()) return { ok: true };
  try { await supabase.auth.signOut(); } catch (e) { /* tetap keluar di sisi klien */ }
  return { ok: true };
}

export function isAdmin(email) {
  return String(email || '').trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

/** Dipanggil tiap halaman: izinkan demo eksplisit, jika tidak alihkan ke login. */
export async function requireAuth(base = '') {
  if (!isConfigured()) return { mode: 'local', session: null };
  const session = await getSession();
  if (session) return { mode: 'auth', session };
  if (isDemo()) return { mode: 'demo', session: null };
  window.location.replace(base + 'login.html');
  return { mode: 'redirect', session: null };
}

export function onAuthChange(callback) {
  if (!isConfigured() || !supabase.auth.onAuthStateChange) return () => {};
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (typeof callback === 'function') callback(event, session);
  });
  return () => { if (data && data.subscription) data.subscription.unsubscribe(); };
}
