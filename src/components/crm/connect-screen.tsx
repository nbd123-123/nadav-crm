"use client";

import { useState } from "react";
import { DATA_PATH, DEFAULT_REPO, saveConnection } from "@/lib/crm/connection";
import { assertRepo, GitHubError, type Connection } from "@/lib/github/repo-file";

const TOKEN_URL = "https://github.com/settings/personal-access-tokens/new";

/** First run on a device: paste a fine-grained GitHub token that can read and write the private data repo. */
export function ConnectScreen({ onConnected, error }: { onConnected: (c: Connection) => void; error?: string }) {
  const [repo, setRepo] = useState(DEFAULT_REPO);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(error ?? "");

  async function connect(e: React.FormEvent) {
    e.preventDefault();
    const conn: Connection = { token: token.trim(), repo: repo.trim(), path: DATA_PATH };
    setBusy(true);
    setMessage("");
    try {
      await assertRepo(conn);
      saveConnection(conn);
      onConnected(conn);
    } catch (err) {
      setMessage(err instanceof GitHubError ? err.message : "החיבור נכשל");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main data-domain="dev" className="grid min-h-dvh place-items-center p-5">
      <form onSubmit={connect} className="card w-full max-w-md space-y-4 p-6 shadow-sm sm:p-8">
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
          <img src="icon.svg" alt="" width={48} height={48} className="mx-auto mb-3" />
          <h1 className="text-2xl font-bold">חיבור המכשיר</h1>
          <p className="mt-1 text-sm text-muted">פעם אחת בכל מכשיר. המפתח נשמר רק בדפדפן הזה.</p>
        </div>

        <ol className="list-decimal space-y-1 ps-5 text-sm text-muted">
          <li>פתח <a href={TOKEN_URL} target="_blank" rel="noopener" className="font-medium text-[var(--accent)] underline">יצירת מפתח ב-GitHub</a>.</li>
          <li>Repository access: <b>Only select repositories</b>, ובחר את ריפו הנתונים.</li>
          <li>Permissions → Contents: <b>Read and write</b>. צור והעתק.</li>
        </ol>

        <label className="grid gap-1.5 text-sm font-medium">ריפו הנתונים
          <input className="field" dir="ltr" value={repo} onChange={(e) => setRepo(e.target.value)} required pattern={"[\\w.\\-]+\\/[\\w.\\-]+"} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">מפתח גישה
          <input className="field font-mono" dir="ltr" type="password" autoComplete="off" placeholder="github_pat_..." value={token} onChange={(e) => setToken(e.target.value)} required />
        </label>

        {message && <p className="rounded-lg bg-red-50 p-2 text-sm text-bad">{message}</p>}
        <button className="btn-primary w-full py-2.5" disabled={busy}>{busy ? "בודק..." : "התחברות"}</button>
      </form>
    </main>
  );
}
