import { supabase, configured } from './supabase-client.js';
import { signIn, getSession, enterDemo, isConfigured } from './auth.js';

const msg = document.getElementById('msg');
const form = document.getElementById('login-form');
const btn = document.getElementById('btn-login');
const pass = document.getElementById('password');
const toggle = document.getElementById('toggle-password');

if (!configured) {
  msg.textContent = 'Supabase belum dikonfigurasi. Isi js/config.js terlebih dahulu.';
  btn.disabled = true;
}

/* Pengguna yang sudah masuk tidak perlu mengulang login — KECUALI mereka
   baru saja logout (reason=logged-out): jangan pernah memantul kembali ke
   dashboard pada kunjungan langsung setelah logout. */
const params = new URLSearchParams(window.location.search);
const dariLogout = params.get('reason') === 'logged-out';
if (dariLogout) {
  try {
    const kunci = Object.keys(window.localStorage).filter(function (k) {
      return k.indexOf('sb-') === 0 && k.indexOf('-auth-token') !== -1;
    });
    kunci.forEach(function (k) { window.localStorage.removeItem(k); });
  } catch (e) { /* abaikan */ }
}
getSession().then((session) => {
  if (session && !dariLogout) window.location.replace('index.html');
});

toggle.addEventListener('click', () => {
  const tampil = pass.type === 'password';
  pass.type = tampil ? 'text' : 'password';
  toggle.textContent = tampil ? 'Sembunyikan' : 'Tampilkan';
  toggle.setAttribute('aria-pressed', tampil ? 'true' : 'false');
  toggle.setAttribute('aria-label', tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isConfigured()) return;
  btn.disabled = true;
  btn.textContent = 'Memeriksa…';
  msg.textContent = '';
  const hasil = await signIn(document.getElementById('email').value, pass.value);
  btn.disabled = false;
  btn.textContent = 'Masuk';
  if (!hasil.ok) {
    msg.textContent = hasil.error;
    pass.focus();
    return;
  }
  window.location.href = 'index.html';
});

document.getElementById('btn-demo').addEventListener('click', () => {
  enterDemo();
  window.location.href = 'index.html';
});

