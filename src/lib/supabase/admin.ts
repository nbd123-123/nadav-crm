import { createClient } from "@supabase/supabase-js";

/** Secret-key client for /api/leads only. Bypasses RLS: never import it from a client component. */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("SUPABASE_SECRET_KEY / NEXT_PUBLIC_SUPABASE_URL missing");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
