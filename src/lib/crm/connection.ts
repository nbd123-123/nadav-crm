/** Where this device keeps its GitHub connection (token + data repo). Stored only in this browser. */
import type { Connection } from "@/lib/github/repo-file";

const KEY = "crm-connection";
export const DEFAULT_REPO = "nbd123-123/nadav-crm-data";
export const DATA_PATH = "crm.json";

export function loadConnection(): Connection | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Connection> | null;
    return raw?.token && raw.repo ? { token: raw.token, repo: raw.repo, path: raw.path || DATA_PATH } : null;
  } catch {
    return null;
  }
}

export function saveConnection(c: Connection): void {
  localStorage.setItem(KEY, JSON.stringify(c));
}

export function clearConnection(): void {
  localStorage.removeItem(KEY);
}
