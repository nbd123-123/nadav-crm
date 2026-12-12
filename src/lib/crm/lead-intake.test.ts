import { describe, expect, it } from "vitest";
import { appendLeadNote, findDuplicate, leadSchema, newContactFromLead, parseOrigins } from "./lead-intake";

const now = new Date("2026-12-12T10:00:00Z");
const lead = leadSchema.parse({ site: "photo", name: " רון ", phone: "052-7654321", email: "ron@example.com", message: "צילום משפחה" });

describe("leadSchema", () => {
  it("trims and defaults", () => {
    expect(lead.name).toBe("רון");
    expect(lead._honey).toBe("");
  });
  it("rejects a bad phone or email", () => {
    expect(leadSchema.safeParse({ ...lead, phone: "12" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, email: "nope" }).success).toBe(false);
  });
  it("rejects an unknown site", () => {
    expect(leadSchema.safeParse({ ...lead, site: "teep" }).success).toBe(false);
  });
});

describe("newContactFromLead", () => {
  it("is a new website lead due today", () => {
    expect(newContactFromLead(lead, now)).toMatchObject({
      domain: "photo", stage: "new", source: "website", follow_up_on: "2026-12-12",
      notes: "[2026-12-12, טופס באתר] צילום משפחה", is_teep: false,
    });
  });
});

describe("findDuplicate", () => {
  const rows = [
    { id: "a", domain: "photo" as const, phone: "+972527654321", notes: null },
    { id: "b", domain: "dev" as const, phone: "0527654321", notes: null },
  ];
  it("matches the same phone in the same domain only", () => {
    expect(findDuplicate(lead, rows)?.id).toBe("a");
    expect(findDuplicate({ ...lead, site: "dev" }, rows)?.id).toBe("b");
    expect(findDuplicate({ ...lead, phone: "0501111111" }, rows)).toBeNull();
  });
});

describe("appendLeadNote", () => {
  it("appends under existing notes", () => {
    expect(appendLeadNote("ישן", lead, now)).toBe("ישן\n\n[2026-12-12, טופס באתר] צילום משפחה");
  });
});

describe("parseOrigins", () => {
  it("splits and strips trailing slashes", () => {
    expect(parseOrigins("https://a.io/, https://b.io")).toEqual(["https://a.io", "https://b.io"]);
    expect(parseOrigins(undefined)).toEqual([]);
  });
});
