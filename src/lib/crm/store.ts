/**
 * Pure operations on the contact list. Every change is a function (list) → list, so a save that
 * lost a race with another device can be re-applied on top of the newer file (see use-contacts.ts).
 */
import type { Contact, ContactInput, Stage } from "./types";

export type Op = (list: Contact[]) => Contact[];

/** Add a new contact. `id` comes from the caller so a retried save does not create two rows. */
export function addContact(id: string, input: ContactInput, now: Date = new Date()): Op {
  const at = now.toISOString();
  const row: Contact = withClosedAt({ ...clean(input), id, closed_at: null, created_at: at, updated_at: at }, null, at);
  return (list) => (list.some((c) => c.id === id) ? list : [row, ...list]);
}

/** Change fields of one contact; a contact deleted meanwhile on another device stays deleted. */
export function updateContact(id: string, patch: Partial<ContactInput>, now: Date = new Date()): Op {
  const at = now.toISOString();
  return (list) =>
    list.map((c) => (c.id === id ? withClosedAt({ ...c, ...clean({ ...c, ...patch }), updated_at: at }, c.stage, at) : c));
}

export function moveStage(id: string, stage: Stage, now?: Date): Op {
  return updateContact(id, { stage }, now);
}

export function removeContact(id: string): Op {
  return (list) => list.filter((c) => c.id !== id);
}

/** Import from a backup: add new ids, overwrite existing ones, never delete. */
export function importContacts(rows: Contact[]): Op {
  return (list) => {
    const incoming = new Map(rows.map((r) => [r.id, r]));
    const kept = list.map((c) => incoming.get(c.id) ?? c);
    const known = new Set(list.map((c) => c.id));
    return [...rows.filter((r) => !known.has(r.id)), ...kept];
  };
}

/** closed_at is set when a deal enters "won" and cleared when it leaves. */
function withClosedAt(c: Contact, previous: Stage | null, at: string): Contact {
  if (c.stage !== "won") return { ...c, closed_at: null };
  if (previous === "won" && c.closed_at) return c;
  return { ...c, closed_at: at };
}

/** Trim text, empty → null, TEEP only in the development domain. */
function clean<T extends ContactInput>(c: T): T {
  const text = (v: string | null) => (v?.trim() ? v.trim() : null);
  return {
    ...c,
    name: c.name.trim(),
    phone: text(c.phone),
    email: text(c.email),
    notes: text(c.notes),
    is_teep: c.domain === "dev" && c.is_teep,
  };
}
