/**
 * Read and write one JSON file in a GitHub repository through the REST contents API.
 * This is the CRM's whole "database": every save is a commit, so git history is the backup.
 */

export type Connection = { token: string; repo: string; path: string }; // repo = "owner/name"

export type FileState<T> = { data: T | null; sha: string | null };

export class GitHubError extends Error {
  constructor(public kind: "auth" | "missing-repo" | "conflict" | "network" | "other", message: string) {
    super(message);
  }
}

const API = "https://api.github.com";

/** The file's parsed JSON and its sha; data is null when the file does not exist yet. */
export async function readJsonFile<T>(c: Connection): Promise<FileState<T>> {
  const res = await call(c, `/repos/${c.repo}/contents/${c.path}`);
  if (res.status === 404) {
    await assertRepo(c);
    return { data: null, sha: null };
  }
  await check(res);
  const meta = (await res.json()) as { sha: string; content?: string; encoding?: string; size: number };
  // Files over 1 MB come without content: read the blob instead.
  const b64 = meta.content && meta.encoding === "base64" ? meta.content : await readBlob(c, meta.sha);
  return { data: JSON.parse(fromBase64(b64)) as T, sha: meta.sha };
}

/** Write the file (creating it when sha is null). Throws GitHubError("conflict") if someone wrote first. */
export async function writeJsonFile(c: Connection, data: unknown, sha: string | null, message: string): Promise<string> {
  const res = await call(c, `/repos/${c.repo}/contents/${c.path}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: toBase64(JSON.stringify(data, null, 2) + "\n"), ...(sha ? { sha } : {}) }),
  });
  if (res.status === 409 || (res.status === 422 && !sha)) throw new GitHubError("conflict", "הקובץ השתנה במכשיר אחר");
  await check(res);
  const body = (await res.json()) as { content: { sha: string } };
  return body.content.sha;
}

/** Check that the token can reach the repository at all. */
export async function assertRepo(c: Connection): Promise<void> {
  const res = await call(c, `/repos/${c.repo}`);
  if (res.status === 404) throw new GitHubError("missing-repo", `הריפו ${c.repo} לא נמצא, או שלמפתח אין גישה אליו`);
  await check(res);
}

async function readBlob(c: Connection, sha: string): Promise<string> {
  const res = await call(c, `/repos/${c.repo}/git/blobs/${sha}`);
  await check(res);
  return ((await res.json()) as { content: string }).content;
}

async function call(c: Connection, path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(API + path, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${c.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
      },
    });
  } catch {
    throw new GitHubError("network", "אין חיבור לאינטרנט, או ש-GitHub לא זמין");
  }
}

async function check(res: Response): Promise<void> {
  if (res.ok) return;
  if (res.status === 401) throw new GitHubError("auth", "מפתח הגישה לא תקין או שפג תוקפו");
  if (res.status === 403) throw new GitHubError("auth", "למפתח אין הרשאת כתיבה לריפו (Contents: Read and write)");
  throw new GitHubError("other", `GitHub החזיר שגיאה ${res.status}`);
}

/** UTF-8 safe base64 (btoa alone breaks on Hebrew). */
export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function fromBase64(b64: string): string {
  const bin = atob(b64.replace(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
}
