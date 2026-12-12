import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAllowedEmail } from "@/lib/auth/allowed";

/**
 * Next.js 16 proxy: refreshes the Supabase session cookie and keeps everything except
 * /login, /auth/* and /api/leads behind sign-in by an allowed email.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response; // not configured yet (fresh clone)

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Nothing between createServerClient and getUser(): it can log users out at random.
  const { data: { user } } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;
  const isPublic = pathname === "/login" || pathname.startsWith("/auth/");

  if (user && !isAllowedEmail(user.email)) {
    await supabase.auth.signOut();
    return redirectTo(request, "/login", "denied");
  }
  if (!user && !isPublic) return redirectTo(request, "/login");
  if (user && pathname === "/login") return redirectTo(request, "/");
  return response;
}

function redirectTo(request: NextRequest, pathname: string, error?: string) {
  const target = request.nextUrl.clone();
  target.pathname = pathname;
  target.search = error ? `?error=${error}` : "";
  return NextResponse.redirect(target);
}

export const config = {
  // Skip static files, images and the public lead endpoint.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|api/leads).*)"],
};
