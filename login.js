/**
 * StaySync — controller halaman autentikasi (web/login.html).
 * Menangani Masuk, Daftar, Lupa Kata Sandi, Pemulihan Kata Sandi, dan Mode Demo.
 */
import { configured } from './supabase-client.js';
import {
  getActiveSession,
  signInWithEmail,
  registerWithEmail,
  sendPasswordReset,
  updateCurrentPassword,
  createDemoSession,
  subscribeAuthChange,
  safeNextUrl,
} from './auth.js';

const $ = (id) => document.getElementById(id);

const EYE_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_CLOSED = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.6a3 3 0 0 0 4.2 4.2"/><path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a16.8 16.8 0 0 1-3.1 4.1"/><path d="M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10.4 10.4 0 0 0 4.4-1"/></svg>';

const params = new URLSearchParams(window.location.search);
const nextTarget = safeNextUrl(params.get('next'), 'index.html');
let activeView = 'login';
let busy = false;

const HEADINGS = {
  login: ['Masuk ke StaySync', 'Gunakan email dan kata sandi akun Anda.'],
  register: ['Buat Akun StaySync', 'Daftarkan akun pemilik untuk mengelola properti Anda.'],
  forgot: ['Reset Kata Sandi', 'Masukkan email terdaftar untuk menerima tautan pemulihan.'],
  recovery: ['Atur Kata Sandi Baru', 'Buat kata sandi baru untuk akun StaySync Anda.'],
};

function showAlert(text, tone = 'info') {
  const box = $('auth-msg');
  if (!text) {
    box.hidden = true;
    box.textContent = '';
    box.className = 'auth-alert';
    return;
  }
  box.textContent = text;
  box.className = `auth-alert auth-alert--${tone}`;
  box.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  box.hidden = false;
}

function setBusy(button, isBusy, busyLabel, idleLabel) {
  busy = isBusy;
  button.disabled = isBusy;
  button.textContent = isBusy ? busyLabel : idleLabel;
}

function setView(view, keepMessage = false) {
  activeView = view;
  const isTab = view === 'login' || view === 'register';
  $('auth-tabs').hidden = !isTab;
  $('tab-login').setAttribute('aria-selected', view === 'login' ? 'true' : 'false');
  $('tab-register').setAttribute('aria-selected', view === 'register' ? 'true' : 'false');

  $('login-form').hidden = view !== 'login';
  $('register-form').hidden = view !== 'register';
  $('forgot-form').hidden = view !== 'forgot';
  $('recovery-form').hidden = view !== 'recovery';

  const [title, subtitle] = HEADINGS[view] || HEADINGS.login;
  $('auth-heading').textContent = title;
  $('auth-subtitle').textContent = subtitle;

  if (!keepMessage) showAlert('');
}

function redirectToApp() {
  window.location.replace(nextTarget);
}

function initPasswordToggles() {
  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.innerHTML = EYE_OPEN;
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-toggle-pw'));
      if (!target) return;
      const show = target.type === 'password';
      target.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      btn.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
      btn.innerHTML = show ? EYE_CLOSED : EYE_OPEN;
    });
  });
}

function isRecoveryUrl() {
  const hash = window.location.hash || '';
  return hash.includes('type=recovery') || params.get('type') === 'recovery';
}

$('tab-login').addEventListener('click', () => setView('login'));
$('tab-register').addEventListener('click', () => setView('register'));
$('btn-forgot').addEventListener('click', () => {
  const typedEmail = $('login-email').value.trim();
  if (typedEmail && !$('forgot-email').value) $('forgot-email').value = typedEmail;
  setView('forgot');
  $('forgot-email').focus();
});
$('btn-back-login').addEventListener('click', () => {
  setView('login');
  $('login-email').focus();
});

$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  showAlert('');
  const btn = $('login-submit');
  setBusy(btn, true, 'Memproses…', 'Masuk');

  try {
    const res = await signInWithEmail($('login-email').value, $('login-password').value);
    if (!res.ok) {
      showAlert(res.error, 'error');
      if (res.field && $(res.field)) $(res.field).focus();
      return;
    }
    showAlert('Berhasil masuk. Mengalihkan ke dashboard…', 'success');
    redirectToApp();
  } finally {
    setBusy(btn, false, 'Memproses…', 'Masuk');
  }
});

$('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  showAlert('');
  const btn = $('reg-submit');
  setBusy(btn, true, 'Mendaftarkan…', 'Buat Akun');

  try {
    const loginUrl = new URL('login.html', window.location.href).href;
    const res = await registerWithEmail({
      name: $('reg-name').value,
      propertyName: $('reg-property').value,
      email: $('reg-email').value,
      password: $('reg-password').value,
      confirmPassword: $('reg-confirm').value,
      redirectTo: loginUrl,
    });
    if (!res.ok) {
      showAlert(res.error, 'error');
      if (res.field && $(res.field)) $(res.field).focus();
      return;
    }
    if (res.needsEmailVerification) {
      $('register-form').reset();
      setView('login', true);
      showAlert('Pendaftaran berhasil! Periksa email Anda untuk tautan konfirmasi sebelum masuk.', 'success');
      return;
    }
    showAlert('Akun berhasil dibuat. Mengalihkan ke dashboard…', 'success');
    redirectToApp();
  } finally {
    setBusy(btn, false, 'Mendaftarkan…', 'Buat Akun');
  }
});

$('forgot-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  showAlert('');
  const btn = $('forgot-submit');
  setBusy(btn, true, 'Mengirim…', 'Kirim Tautan Reset');

  try {
    const recoveryUrl = new URL('login.html?type=recovery', window.location.href).href;
    const res = await sendPasswordReset($('forgot-email').value, recoveryUrl);
    if (!res.ok) {
      showAlert(res.error, 'error');
      if (res.field && $(res.field)) $(res.field).focus();
      return;
    }
    showAlert(`Tautan reset kata sandi telah dikirim ke ${res.email}. Periksa kotak masuk atau folder spam Anda.`, 'success');
  } finally {
    setBusy(btn, false, 'Mengirim…', 'Kirim Tautan Reset');
  }
});

$('recovery-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  showAlert('');
  const btn = $('rec-submit');
  setBusy(btn, true, 'Menyimpan…', 'Simpan Kata Sandi Baru');

  try {
    const res = await updateCurrentPassword($('rec-password').value, $('rec-confirm').value);
    if (!res.ok) {
      showAlert(res.error, 'error');
      if (res.field && $(res.field)) $(res.field).focus();
      return;
    }
    showAlert('Kata sandi berhasil diperbarui. Mengalihkan ke dashboard…', 'success');
    redirectToApp();
  } finally {
    setBusy(btn, false, 'Menyimpan…', 'Simpan Kata Sandi Baru');
  }
});

$('btn-demo').addEventListener('click', () => {
  createDemoSession();
  showAlert('Masuk sebagai Mode Demo (Pak Joko). Mengalihkan…', 'success');
  redirectToApp();
});

async function init() {
  initPasswordToggles();
  $('auth-config-note').hidden = configured;

  if (params.get('reason') === 'logged-out') {
    showAlert('Anda telah keluar dari akun StaySync.', 'info');
  } else if (params.get('reason') === 'auth-required') {
    showAlert('Silakan masuk terlebih dahulu untuk mengakses dashboard StaySync.', 'info');
  }

  if (isRecoveryUrl()) {
    setView('recovery', true);
  } else {
    setView('login', Boolean(params.get('reason')));
  }

  await subscribeAuthChange((event) => {
    if (event === 'PASSWORD_RECOVERY') {
      setView('recovery', true);
      showAlert('Tautan pemulihan terverifikasi. Silakan masukkan kata sandi baru Anda.', 'info');
    }
  });

  if (activeView !== 'recovery') {
    const session = await getActiveSession();
    if (session.authenticated) {
      redirectToApp();
    }
  }
}

init();
