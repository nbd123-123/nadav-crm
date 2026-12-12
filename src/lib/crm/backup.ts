/** Export to JSON (full backup) and CSV (spreadsheet), and parse a JSON backup for import. */
import { backupSchema, type Backup } from "./schema";
import { DOMAIN_LABEL, SOURCE_LABEL, STAGE_LABEL, type Contact } from "./types";

/** The backup object. The data file in the GitHub repo has this same shape, so it is itself a backup. */
export function toBackup(contacts: Contact[], now: Date = new Date()): Backup {
  return { format: "nadav-crm", version: 1, exported_at: now.toISOString(), contacts };
}

/** Full backup of every domain, restorable with parseBackup. */
export function toBackupJson(contacts: Contact[], now: Date = new Date()): string {
  return JSON.stringify(toBackup(contacts, now), null, 2);
}

/** Parse and validate a backup file. Throws a Hebrew message when the file is not a valid backup. */
export function parseBackup(text: string): Contact[] {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("הקובץ אינו JSON תקין");
  }
  const parsed = backupSchema.safeParse(raw);
  if (!parsed.success) throw new Error("הקובץ אינו גיבוי של nadav-crm, או שהוא פגום");
  if (new Set(parsed.data.contacts.map((c) => c.id)).size !== parsed.data.contacts.length) {
    throw new Error("בקובץ יש רשומות כפולות");
  }
  return parsed.data.contacts;
}

/** How an import would change the data: rows to add and rows to overwrite. Nothing is ever deleted. */
export function importPlan(incoming: Contact[], existing: Contact[]): { added: number; updated: number } {
  const ids = new Set(existing.map((c) => c.id));
  const updated = incoming.filter((c) => ids.has(c.id)).length;
  return { added: incoming.length - updated, updated };
}

const CSV_COLUMNS: [string, (c: Contact) => string][] = [
  ["תחום", (c) => DOMAIN_LABEL[c.domain]],
  ["שם", (c) => c.name],
  ["טלפון", (c) => c.phone ?? ""],
  ["מייל", (c) => c.email ?? ""],
  ["מקור", (c) => SOURCE_LABEL[c.source]],
  ["שלב", (c) => STAGE_LABEL[c.stage]],
  ["סכום", (c) => (c.amount == null ? "" : String(c.amount))],
  ["מעקב", (c) => c.follow_up_on ?? ""],
  ["TEEP", (c) => (c.is_teep ? "כן" : "")],
  ["הערות", (c) => c.notes ?? ""],
  ["נוצר", (c) => c.created_at.slice(0, 10)],
];

/** CSV with a BOM so Excel shows Hebrew correctly. */
export function toCsv(contacts: Contact[]): string {
  const rows = [CSV_COLUMNS.map(([h]) => h), ...contacts.map((c) => CSV_COLUMNS.map(([, get]) => get(c)))];
  return "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}

function csvCell(value: string): string {
  // Leading = + - @ would run as a formula in Excel.
  const safe = /^[=+\-@]/.test(value) ? "'" + value : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}
