/**
 * StaySync — layanan autentikasi (Supabase Auth + Mode Demo lokal).
 *
 * Logika murni (validasi, sanitasi redirect, pemetaan galat, inisial, dan
 * penyimpanan sesi demo) dipisah dari DOM dan jaringan agar dapat diuji langsung
 * dengan `node --test`.
 */
import { getSupabase, configured } from './supabase-client.js';

export const DEMO_SESSION_KEY = 'staysync.auth.demo.v1';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const memory = new Map();

export const localStorageAdapter = {
  get(key) {
    try {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
    } catch (e) { /* mode privat */ }
    return memory.has(key) ? memory.get(key) : null;
  },
  set(key, value) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
        return true;
      }
    } catch (e) { /* jatuh ke memori */ }
    memory.set(key, value);
    return true;
  },
  remove(key) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch (e) { /* abaikan */ }
    memory.delete(key);
  },
};

let storage = localStorageAdapter;

export function setStorageAdapter(next) {
  storage = next || localStorageAdapter;
}

/* ------------------------------------------------------------------ *
 * Validasi & utilitas murni
 * ------------------------------------------------------------------ */

export function validateEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) return { ok: false, error: 'Email wajib diisi.' };
  if (clean.length > 160 || !EMAIL_RE.test(clean)) {
    return { ok: false, error: 'Format email tidak valid.' };
  }
  return { ok: true, email: clean };
}

export function validateLoginInput({ email, password }) {
  const em = validateEmail(email);
  if (!em.ok) return { ok: false, field: 'login-email', error: em.error };
  const pw = String(password || '');
  if (!pw) return { ok: false, field: 'login-password', error: 'Kata sandi wajib diisi.' };
  if (pw.length < 6) {
    return { ok: false, field: 'login-password', error: 'Kata sandi minimal 6 karakter.' };
  }
  return { ok: true, email: em.email, password: pw };
}

export function validateRegisterInput({ name, propertyName, email, password, confirmPassword }) {
  const cleanName = String(name || '').trim();
  if (!cleanName || cleanName.length < 2) {
    return { ok: false, field: 'reg-name', error: 'Nama lengkap minimal 2 karakter.' };
  }
  if (cleanName.length > 80) {
    return { ok: false, field: 'reg-name', error: 'Nama lengkap maksimal 80 karakter.' };
  }
  const cleanProp = String(propertyName || '').trim() || 'Villa Asri Ungaran';
  if (cleanProp.length > 120) {
    return { ok: false, field: 'reg-property', error: 'Nama properti maksimal 120 karakter.' };
  }
  const em = validateEmail(email);
  if (!em.ok) return { ok: false, field: 'reg-email', error: em.error };

  const pw = String(password || '');
  if (pw.length < 6) {
    return { ok: false, field: 'reg-password', error: 'Kata sandi minimal 6 karakter.' };
  }
  if (pw !== String(confirmPassword || '')) {
    return { ok: false, field: 'reg-confirm', error: 'Konfirmasi kata sandi tidak cocok.' };
  }
  return {
    ok: true,
    name: cleanName,
    propertyName: cleanProp,
    email: em.email,
    password: pw,
  };
}

export function validateNewPasswordInput({ password, confirmPassword }) {
  const pw = String(password || '');
  if (pw.length < 6) {
    return { ok: false, field: 'rec-password', error: 'Kata sandi baru minimal 6 karakter.' };
  }
  if (pw !== String(confirmPassword || '')) {
    return { ok: false, field: 'rec-confirm', error: 'Konfirmasi kata sandi tidak cocok.' };
  }
  return { ok: true, password: pw };
}

export function getInitials(name, email) {
  const src = String(name || '').trim();
  if (src) {
    const parts = src.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }
  const em = String(email || '').trim();
  if (em) return em.slice(0, 2).toUpperCase();
  return 'SS';
}

/**
 * Pastikan parameter ?next= hanya mengarah ke halaman internal StaySync
 * (mencegah open redirect ke domain luar atau skema berbahaya).
 */
export function safeNextUrl(next, fallback = 'index.html') {
  const raw = String(next || '').trim();
  if (!raw) return fallback;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith('//') || raw.startsWith('\\')) {
    return fallback;
  }
  if (raw.includes('..') || /[\r\n]/.test(raw)) return fallback;
  const normalized = raw.replace(/^\/+/, '');
  if (!normalized || /^login\.html(?:[?#]|$)/i.test(normalized)) return fallback;
  if (!/^(?:index\.html|pages\/[a-z0-9-]+\.html)(?:[?#].*)?$/i.test(normalized)) {
    return fallback;
  }
  return normalized;
}

export function mapAuthError(err) {
  const msg = String((err && (err.message || err.error_description)) || err || '').toLowerCase();
  if (!msg) return 'Terjadi gangguan autentikasi. Silakan coba lagi.';
  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return 'Email atau kata sandi salah.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email belum diverifikasi. Periksa kotak masuk atau folder spam Anda.';
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa Kata Sandi.';
  }
  if (msg.includes('password should be at least')) {
    return 'Kata sandi minimal 6 karakter.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('security purposes')) {
    return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  }
  if (msg.includes('same password') || msg.includes('different from the old password')) {
    return 'Kata sandi baru harus berbeda dari kata sandi sebelumnya.';
  }
  if (msg.includes('network') || msg.includes('failed to fetch')) {
    return 'Tidak dapat menghubungi server autentikasi. Periksa koneksi internet Anda.';
  }
  return 'Autentikasi gagal: ' + String(err.message || err);
}

export function formatSupabaseUser(user) {
  if (!user) return null;
  const meta = user.user_metadata || {};
  const email = user.email || '';
  const name = String(meta.full_name || meta.name || '').trim()
    || (email ? email.split('@')[0] : 'Pengguna');
  const role = String(meta.role || 'Pemilik').trim() || 'Pemilik';
  const propertyName = String(meta.property_name || 'Villa Asri Ungaran').trim() || 'Villa Asri Ungaran';
  return {
    id: user.id || '',
    name,
    email,
    role,
    propertyName,
    initials: getInitials(name, email),
    mode: 'supabase',
  };
}

/* ------------------------------------------------------------------ *
 * Sesi Mode Demo (lokal)
 * ------------------------------------------------------------------ */

export function createDemoSession(custom = {}) {
  const name = String(custom.name || 'Pak Joko').trim() || 'Pak Joko';
  const email = String(custom.email || 'joko@villaasri.example').trim();
  const role = String(custom.role || 'Pemilik').trim() || 'Pemilik';
  const propertyName = String(custom.propertyName || 'Villa Asri Ungaran').trim() || 'Villa Asri Ungaran';
  const session = {
    mode: 'demo',
    createdAt: new Date().toISOString(),
    user: {
      id: 'demo-local',
      name,
      email,
      role,
      propertyName,
      initials: getInitials(name, email),
      mode: 'demo',
    },
  };
  storage.set(DEMO_SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getDemoSession() {
  const raw = storage.get(DEMO_SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.mode !== 'demo' || !parsed.user) return null;
    const u = parsed.user;
    return {
      mode: 'demo',
      createdAt: parsed.createdAt || null,
      user: {
        id: u.id || 'demo-local',
        name: u.name || 'Pak Joko',
        email: u.email || 'joko@villaasri.example',
        role: u.role || 'Pemilik',
        propertyName: u.propertyName || 'Villa Asri Ungaran',
        initials: getInitials(u.name || 'Pak Joko', u.email),
        mode: 'demo',
      },
    };
  } catch (e) {
    return null;
  }
}

export function clearDemoSession() {
  storage.remove(DEMO_SESSION_KEY);
}

/* ------------------------------------------------------------------ *
 * Operasi autentikasi (Supabase + fallback Mode Demo)
 * ------------------------------------------------------------------ */

export async function getActiveSession() {
  if (configured) {
    const sb = await getSupabase();
    if (sb) {
      try {
        const { data, error } = await sb.auth.getSession();
        if (!error && data && data.session && data.session.user) {
          return {
            authenticated: true,
            mode: 'supabase',
            user: formatSupabaseUser(data.session.user),
            session: data.session,
          };
        }
      } catch (e) { /* lanjut cek demo */ }
    }
  }

  const demo = getDemoSession();
  if (demo) {
    return {
      authenticated: true,
      mode: 'demo',
      user: demo.user,
      session: demo,
    };
  }

  return { authenticated: false, mode: null, user: null, session: null };
}

export async function signInWithEmail(email, password) {
  const check = validateLoginInput({ email, password });
  if (!check.ok) return { ok: false, field: check.field, error: check.error };

  if (!configured) {
    return { ok: false, error: 'Konfigurasi Supabase belum diisi di js/config.js. Gunakan Mode Demo untuk uji coba lokal.' };
  }
  const sb = await getSupabase();
  if (!sb) {
    return { ok: false, error: 'Layanan Supabase tidak dapat dijangkau. Periksa koneksi atau gunakan Mode Demo.' };
  }

  const { data, error } = await sb.auth.signInWithPassword({
    email: check.email,
    password: check.password,
  });
  if (error) return { ok: false, error: mapAuthError(error) };

  clearDemoSession();
  return {
    ok: true,
    user: formatSupabaseUser(data && data.user),
    session: data && data.session,
  };
}

export async function registerWithEmail({ name, propertyName, email, password, confirmPassword, redirectTo }) {
  const check = validateRegisterInput({ name, propertyName, email, password, confirmPassword });
  if (!check.ok) return { ok: false, field: check.field, error: check.error };

  if (!configured) {
    return { ok: false, error: 'Konfigurasi Supabase belum diisi di js/config.js. Gunakan Mode Demo untuk uji coba lokal.' };
  }
  const sb = await getSupabase();
  if (!sb) {
    return { ok: false, error: 'Layanan Supabase tidak dapat dijangkau. Periksa koneksi atau gunakan Mode Demo.' };
  }

  const options = {
    data: {
      full_name: check.name,
      property_name: check.propertyName,
      role: 'Pemilik',
    },
  };
  if (redirectTo) options.emailRedirectTo = redirectTo;

  const { data, error } = await sb.auth.signUp({
    email: check.email,
    password: check.password,
    options,
  });
  if (error) return { ok: false, error: mapAuthError(error) };

  // Supabase mengembalikan user dengan identities kosong jika email sudah terdaftar saat konfirmasi aktif
  if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return { ok: false, field: 'reg-email', error: 'Email ini sudah terdaftar. Silakan masuk atau reset kata sandi.' };
  }

  const hasSession = Boolean(data && data.session);
  if (hasSession) clearDemoSession();
  return {
    ok: true,
    needsEmailVerification: !hasSession,
    user: formatSupabaseUser(data && data.user),
  };
}

export async function sendPasswordReset(email, redirectTo) {
  const check = validateEmail(email);
  if (!check.ok) return { ok: false, field: 'forgot-email', error: check.error };

  if (!configured) {
    return { ok: false, error: 'Reset kata sandi memerlukan koneksi Supabase.' };
  }
  const sb = await getSupabase();
  if (!sb) {
    return { ok: false, error: 'Layanan Supabase tidak dapat dijangkau.' };
  }

  const options = redirectTo ? { redirectTo } : undefined;
  const { error } = await sb.auth.resetPasswordForEmail(check.email, options);
  if (error) return { ok: false, error: mapAuthError(error) };
  return { ok: true, email: check.email };
}

export async function updateCurrentPassword(password, confirmPassword) {
  const check = validateNewPasswordInput({ password, confirmPassword });
  if (!check.ok) return { ok: false, field: check.field, error: check.error };

  const sb = await getSupabase();
  if (!sb) return { ok: false, error: 'Layanan Supabase tidak dapat dijangkau.' };

  const { error } = await sb.auth.updateUser({ password: check.password });
  if (error) return { ok: false, error: mapAuthError(error) };
  return { ok: true };
}

export async function signOut() {
  clearDemoSession();
  if (configured) {
    const sb = await getSupabase();
    if (sb) {
      try { await sb.auth.signOut(); } catch (e) { /* tetap lanjut keluar lokal */ }
    }
  }
  return { ok: true };
}

export async function subscribeAuthChange(callback) {
  if (!configured) return () => {};
  const sb = await getSupabase();
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return () => {
    if (data && data.subscription) data.subscription.unsubscribe();
  };
}
