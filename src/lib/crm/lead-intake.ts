/** Validation and shaping of a website lead posted to /api/leads (docs/design.md, "קליטת לידים"). */
import { z } from "zod";
import { todayIL } from "./dates";
import { toInternational } from "./phone";
import type { Contact, ContactInput, Domain } from "./types";

export const leadSchema = z.object({
  site: z.enum(["dev", "photo"]),
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(40).refine((p) => toInternational(p) !== null, "טלפון לא תקין"),
  email: z.email().max(200),
  message: z.string().trim().max(4000).optional().default(""),
  _honey: z.string().optional().default(""),
});

export type Lead = z.infer<typeof leadSchema>;

/** The origins allowed to post leads, from a comma-separated env value. */
export function parseOrigins(value: string | undefined): string[] {
  return (value ?? "").split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean);
}

/** A new contact row for a lead that matches nobody yet. */
export function newContactFromLead(lead: Lead, now: Date = new Date()): ContactInput {
  return {
    domain: lead.site,
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    source: "website",
    notes: lead.message ? noteLine(lead.message, now) : null,
    stage: "new",
    amount: null,
    follow_up_on: todayIL(now),
    is_teep: false,
  };
}

/** The existing contact in the same domain with the same phone, if any. */
export function findDuplicate(lead: Lead, contacts: Pick<Contact, "id" | "domain" | "phone" | "notes">[]) {
  const phone = toInternational(lead.phone);
  return contacts.find((c) => c.domain === (lead.site as Domain) && toInternational(c.phone) === phone) ?? null;
}

/** Notes after a repeat lead: the new message appended under a dated line. */
export function appendLeadNote(notes: string | null, lead: Lead, now: Date = new Date()): string {
  const line = noteLine(lead.message || "פנה שוב דרך הטופס באתר", now);
  return notes ? `${notes}\n\n${line}` : line;
}

function noteLine(message: string, now: Date): string {
  return `[${todayIL(now)}, טופס באתר] ${message}`;
}
