import { describe, expect, it } from "vitest";
import { pairingUrl, readPairingHash } from "./pairing";

const c = { token: "github_pat_ABC_123", repo: "nbd123-123/nadav-crm-data", path: "crm.json" };

describe("pairing link", () => {
  it("round-trips through the URL fragment", () => {
    const url = pairingUrl("https://nbd123-123.github.io/nadav-crm/#old", c);
    expect(url.startsWith("https://nbd123-123.github.io/nadav-crm/#connect=")).toBe(true);
    expect(readPairingHash(url.slice(url.indexOf("#")))).toEqual(c);
  });
  it("ignores other or broken hashes", () => {
    expect(readPairingHash("")).toBeNull();
    expect(readPairingHash("#something")).toBeNull();
    expect(readPairingHash("#connect=%%%")).toBeNull();
    expect(readPairingHash("#connect=" + btoa(JSON.stringify({ t: "x", r: "not a repo" })))).toBeNull();
  });
});
