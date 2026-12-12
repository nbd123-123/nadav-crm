import { describe, expect, it } from "vitest";
import { importPlan, parseBackup, toBackupJson, toCsv } from "./backup";
import type { Contact } from "./types";

const base: Contact = {
  id: "6f1c1a52-6b0e-4a7e-9b8c-0a1b2c3d4e5f", domain: "dev", name: "דנה", phone: "054-1234567", email: null,
  source: "website", notes: 'אמרה "אולי", בינואר', stage: "proposal", amount: 4500, follow_up_on: "2026-12-14",
  is_teep: true, closed_at: null, created_at: "2026-12-01T10:00:00.000Z", updated_at: "2026-12-01T10:00:00.000Z",
};

describe("backup round trip", () => {
  it("parses what it exports", () => {
    expect(parseBackup(toBackupJson([base]))).toEqual([base]);
  });
  it("rejects a file that is not a backup", () => {
    expect(() => parseBackup('{"foo":1}')).toThrow("אינו גיבוי");
    expect(() => parseBackup("not json")).toThrow("JSON");
  });
  it("rejects duplicate ids", () => {
    const json = JSON.stringify({ format: "nadav-crm", version: 1, exported_at: "x", contacts: [base, base] });
    expect(() => parseBackup(json)).toThrow("כפולות");
  });
});

describe("importPlan", () => {
  it("counts added and updated rows", () => {
    const other = { ...base, id: "7f1c1a52-6b0e-4a7e-9b8c-0a1b2c3d4e5f" };
    expect(importPlan([base, other], [base])).toEqual({ added: 1, updated: 1 });
  });
});

describe("toCsv", () => {
  it("starts with a BOM, quotes commas and quotes, labels in Hebrew", () => {
    const csv = toCsv([base]);
    expect(csv.startsWith("﻿תחום,שם")).toBe(true);
    expect(csv).toContain('"אמרה ""אולי"", בינואר"');
    expect(csv).toContain("הצעת מחיר");
  });
  it("defuses spreadsheet formulas", () => {
    expect(toCsv([{ ...base, name: "=HYPERLINK(1)", notes: null }])).toContain("'=HYPERLINK(1)");
  });
});
