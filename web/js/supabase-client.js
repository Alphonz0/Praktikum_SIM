import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";
export { ADMIN_EMAIL, ADMIN_NAME } from "./config.js";
export const configured = !SUPABASE_URL.startsWith("ISI_") && !SUPABASE_ANON_KEY.startsWith("ISI_");
export const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
