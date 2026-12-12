import { describe, expect, it } from "vitest";
import { addContact, importContacts, moveStage, removeContact, updateContact } from "./store";
import type { Contact, ContactInput } from "./types";

const t1 = new Date("2026-12-10T10:00:00Z");
const t2 = new Date("2026-12-12T10:00:00Z");
const input: ContactInput = {
  domain: "photo", name: "  דנה ", phone: " ", email: "d@x.co", source: "manual", notes: "", stage: "new",
  amount: 1000, follow_up_on: null, is_teep: true,
};

describe("addContact", () => {
  it("cleans fields and stamps times", () => {
    const [c] = addContact("a", input, t1)([]);
    expect(c).toMatchObject({ id: "a", name: "דנה", phone: null, notes: null, is_teep: false, created_at: t1.toISOString(), closed_at: null });
  });
  it("is idempotent for the same id (retried save)", () => {
    const op = addContact("a", input, t1);
    expect(op(op([]))).toHaveLength(1);
  });
});

describe("stage moves", () => {
  const start = addContact("a", input, t1)([]);
  it("stamps closed_at on entering won and keeps it on later edits", () => {
    const won = moveStage("a", "won", t2)(start);
    expect(won[0].closed_at).toBe(t2.toISOString());
    const edited = updateContact("a", { notes: "x" }, new Date("2026-12-20T00:00:00Z"))(won);
    expect(edited[0].closed_at).toBe(t2.toISOString());
  });
  it("clears closed_at when leaving won", () => {
    const back = moveStage("a", "proposal", t2)(moveStage("a", "won", t1)(start));
    expect(back[0].closed_at).toBeNull();
  });
  it("does not resurrect a contact removed on another device", () => {
    expect(updateContact("a", { notes: "x" })(removeContact("a")(start))).toEqual([]);
  });
});

describe("importContacts", () => {
  it("adds and overwrites, never deletes", () => {
    const list = [...addContact("a", input, t1)([]), ...addContact("b", input, t1)([])];
    const incoming = { ...list[0], name: "חדש" } as Contact;
    const extra = { ...list[0], id: "c" } as Contact;
    const out = importContacts([incoming, extra])(list);
    expect(out.map((c) => [c.id, c.name])).toEqual([["c", "דנה"], ["a", "חדש"], ["b", "דנה"]]);
  });
});
