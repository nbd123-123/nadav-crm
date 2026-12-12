/** CRM domain types and the Hebrew labels shown for them (docs/design.md). */

export const DOMAINS = ["dev", "photo"] as const;
export type Domain = (typeof DOMAINS)[number];

export const DOMAIN_LABEL: Record<Domain, string> = {
  dev: "פיתוח",
  photo: "צילום ועריכה",
};

export const STAGES = ["new", "intro", "proposal", "negotiation", "won", "lost"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABEL: Record<Stage, string> = {
  new: "ליד חדש",
  intro: "שיחת היכרות",
  proposal: "הצעת מחיר",
  negotiation: "משא ומתן",
  won: "נסגר",
  lost: "לא רלוונטי",
};

/** Stages that still count as an open deal. */
export const OPEN_STAGES: readonly Stage[] = ["new", "intro", "proposal", "negotiation"];

export const SOURCES = ["website", "whatsapp", "instagram", "referral", "manual", "other"] as const;
export type Source = (typeof SOURCES)[number];

export const SOURCE_LABEL: Record<Source, string> = {
  website: "טופס באתר",
  whatsapp: "וואטסאפ",
  instagram: "אינסטגרם",
  referral: "המלצה",
  manual: "הוזן ידנית",
  other: "אחר",
};

/** A contact row as stored in public.contacts (owner_id omitted: RLS handles it). */
export type Contact = {
  id: string;
  domain: Domain;
  name: string;
  phone: string | null;
  email: string | null;
  source: Source;
  notes: string | null;
  stage: Stage;
  amount: number | null;
  follow_up_on: string | null; // YYYY-MM-DD
  is_teep: boolean;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Fields the user edits in the contact form. */
export type ContactInput = Pick<
  Contact,
  "domain" | "name" | "phone" | "email" | "source" | "notes" | "stage" | "amount" | "follow_up_on" | "is_teep"
>;

/** Whether a stage is still open (not won, not lost). */
export function isOpen(stage: Stage): boolean {
  return OPEN_STAGES.includes(stage);
}
