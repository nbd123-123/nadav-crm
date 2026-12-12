import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Supabase client for Route Handlers and Server Components. Create one per request. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Component: cookies are read-only there; proxy.ts refreshes the session.
        }
      },
    },
  });
}
