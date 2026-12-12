import { createBrowserClient } from "@supabase/ssr";

/** Supabase client for Client Components. RLS limits it to the signed-in user's rows. */
export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
