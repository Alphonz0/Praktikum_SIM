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
const DEMO_PROFILE_KEY = 'staysync.auth.demo.v1';
const DEMO_USER = { name: 'Mode Demo', initials: 'SS', role: 'Pemilik', propertyName: 'Villa Asri Ungaran', email: '' };

export function isConfigured() { return configured && !!supabase; }
export function isDemo() {
  try { return window.localStorage.getItem(DEMO_KEY) === '1'; } catch (e) { return false; }
}
export function enterDemo() {
  try {
    window.localStorage.setItem(DEMO_KEY, '1');
    /* Format baru yang dibaca layout.js (readDemoFallback). */
    window.localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify({ mode: 'demo', user: DEMO_USER }));
  } catch (e) { /* abaikan */ }
}
export function exitDemo() {
  try {
    window.localStorage.removeItem(DEMO_KEY);
    window.localStorage.removeItem(DEMO_PROFILE_KEY);
  } catch (e) { /* abaikan */ }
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
  try { await supabase.auth.signOut(); } catch (e) { /* lanjut pembersihan paksa */ }
  /* Pembersihan paksa: bila permintaan logout ke server gagal (jaringan) atau
     race supabase-js menyisakan sesi di penyimpanan, token tidak boleh tinggal —
     kalau tidak, halaman login akan menganggap pengguna masih masuk. */
  try {
    const kunci = Object.keys(window.localStorage).filter(function (k) {
      return k.indexOf('sb-') === 0 && k.indexOf('-auth-token') !== -1;
    });
    kunci.forEach(function (k) { window.localStorage.removeItem(k); });
  } catch (e) { /* abaikan */ }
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

/* ------------------------------------------------------------------ *
 * API ter-normalisasi yang dipakai layout.js (getActiveSession /
 * subscribeAuthChange). Sesinya berbentuk:
 *   { authenticated: boolean, mode: 'auth'|'demo'|'local', user: {...} }
 * ------------------------------------------------------------------ */

function demoSession() {
  return { authenticated: true, mode: 'demo', user: Object.assign({}, DEMO_USER) };
}

/** Profil ringkas untuk shell UI dari sesi Supabase. */
function normalizeUser(user) {
  const email = user && user.email ? String(user.email) : '';
  const meta = (user && user.user_metadata) || {};
  let nama = String(meta.full_name || meta.name || '').trim();
  if (!nama) nama = email.split('@')[0] || 'Pengguna';
  const inisial = nama.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'SS';
  return {
    name: nama,
    initials: inisial,
    role: String(meta.role || 'Pemilik'),
    propertyName: String(meta.property_name || meta.propertyName || 'Villa Asri Ungaran'),
    email,
  };
}

/** Dipakai layout.js untuk menjaga halaman: sesi auth, demo, atau tolak. */
export async function getActiveSession() {
  if (!isConfigured()) {
    if (isDemo()) return demoSession();
    return { authenticated: false };
  }
  const session = await getSession();
  if (session) {
    return { authenticated: true, mode: 'auth', user: normalizeUser(session.user) };
  }
  if (isDemo()) return demoSession();
  return { authenticated: false };
}

/** Jembatan notifikasi perubahan sesi untuk layout.js. */
export function subscribeAuthChange(callback) {
  return onAuthChange(function (event) {
    if (typeof callback === 'function') callback(event);
  });
}
