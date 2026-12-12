/**
 * Pairing link: moves this device's connection to a phone through a QR code.
 * The connection rides in the URL fragment (#connect=...), which browsers never send to the server,
 * and the app removes it from the address bar and history as soon as it has read it.
 */
import type { Connection } from "@/lib/github/repo-file";

const PREFIX = "#connect=";

/** Link that connects whoever opens it. Treat it like the token itself. */
export function pairingUrl(pageUrl: string, c: Connection): string {
  const payload = JSON.stringify({ t: c.token, r: c.repo, p: c.path });
  const b64 = btoa(payload).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return pageUrl.split("#")[0] + PREFIX + b64;
}

/** The connection carried by a location hash, or null if there is none or it is malformed. */
export function readPairingHash(hash: string): Connection | null {
  if (!hash.startsWith(PREFIX)) return null;
  try {
    const b64 = hash.slice(PREFIX.length).replace(/-/g, "+").replace(/_/g, "/");
    const { t, r, p } = JSON.parse(atob(b64)) as { t?: unknown; r?: unknown; p?: unknown };
    if (typeof t !== "string" || typeof r !== "string" || !t || !/^[\w.-]+\/[\w.-]+$/.test(r)) return null;
    return { token: t, repo: r, path: typeof p === "string" && p ? p : "crm.json" };
  } catch {
    return null;
  }
}
