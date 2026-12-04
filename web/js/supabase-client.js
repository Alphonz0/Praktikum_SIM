import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const SUPABASE_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';

export const configured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_URL.startsWith('ISI_') &&
  !SUPABASE_ANON_KEY.startsWith('ISI_')
);

let clientPromise = null;

/**
 * Muat Supabase client secara lazy agar:
 * 1. Mode offline / CDN diblokir tidak menjatuhkan modul halaman.
 * 2. Pengujian Node (`node --test`) dapat mengimpor auth.js tanpa skema https://.
 */
export async function getSupabase() {
  if (!configured) return null;
  if (!clientPromise) {
    clientPromise = import(SUPABASE_CDN)
      .then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }))
      .catch(() => null);
  }
  return clientPromise;
}
