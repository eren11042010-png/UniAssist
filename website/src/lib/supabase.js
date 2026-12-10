import { createClient } from "@supabase/supabase-js";

const configuredUrl = import.meta.env.VITE_SUPABASE_URL;
const normalizedUrl = configuredUrl?.replace(/\/(?:rest\/v1|v1)\/?$/, "");
const supabaseUrl = normalizedUrl?.replace(/\/+$/, "");
const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseKey &&
  /^https:\/\/[^/]+\.supabase\.co\/?$/.test(supabaseUrl) &&
  !supabaseUrl.includes("your-project") &&
  !supabaseKey.includes("your-supabase")
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;
