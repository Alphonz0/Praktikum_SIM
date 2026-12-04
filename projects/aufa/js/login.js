import { supabase, configured } from "./supabase-client.js";
const msg = document.querySelector("#msg");
if (!configured) msg.textContent = "Isi js/config.js dengan data Supabase Anda dulu.";
document.querySelector("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!configured) return;
  const f = new FormData(e.target);
  const { error } = await supabase.auth.signInWithPassword({ email: f.get("email"), password: f.get("password") });
  if (error) { msg.textContent = "Email atau kata sandi salah."; return; }
  location.href = "pages/rooms.html";
});
