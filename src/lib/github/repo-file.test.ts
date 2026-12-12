import { afterEach, describe, expect, it, vi } from "vitest";
import { fromBase64, GitHubError, readJsonFile, toBase64, writeJsonFile } from "./repo-file";

const c = { token: "t", repo: "me/data", path: "crm.json" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

afterEach(() => vi.unstubAllGlobals());

describe("base64", () => {
  it("round-trips Hebrew", () => {
    expect(fromBase64(toBase64("שלום ₪ TEEP"))).toBe("שלום ₪ TEEP");
  });
});

describe("readJsonFile", () => {
  it("decodes content and returns the sha", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ sha: "s1", encoding: "base64", content: toBase64('{"a":"א"}'), size: 9 })));
    expect(await readJsonFile(c)).toEqual({ data: { a: "א" }, sha: "s1" });
  });
  it("treats a missing file in a reachable repo as empty", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (url.endsWith("/repos/me/data") ? json({}) : json({}, 404))));
    expect(await readJsonFile(c)).toEqual({ data: null, sha: null });
  });
  it("reports a missing repo", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({}, 404)));
    await expect(readJsonFile(c)).rejects.toMatchObject({ kind: "missing-repo" });
  });
  it("reports a bad token", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({}, 401)));
    await expect(readJsonFile(c)).rejects.toBeInstanceOf(GitHubError);
  });
});

describe("writeJsonFile", () => {
  it("sends sha and returns the new one", async () => {
    const fetch = vi.fn(async () => json({ content: { sha: "s2" } }));
    vi.stubGlobal("fetch", fetch);
    expect(await writeJsonFile(c, { a: 1 }, "s1", "msg")).toBe("s2");
    const body = JSON.parse((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body).toMatchObject({ sha: "s1", message: "msg" });
  });
  it("maps 409 to a conflict", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({}, 409)));
    await expect(writeJsonFile(c, {}, "old", "m")).rejects.toMatchObject({ kind: "conflict" });
  });
});
