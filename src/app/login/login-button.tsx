"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Starts Google OAuth; Supabase returns to /auth/callback. */
export function LoginButton() {
  const [busy, setBusy] = useState(false);
  async function signIn() {
    setBusy(true);
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }
  return (
    <button onClick={signIn} disabled={busy} className="btn-primary mt-6 w-full py-2.5">
      {busy ? "מעביר לגוגל..." : "כניסה עם Google"}
    </button>
  );
}
