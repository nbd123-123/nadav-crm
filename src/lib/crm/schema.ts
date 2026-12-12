/** zod schemas shared by the import file and the lead intake endpoint. */
import { z } from "zod";
import { DOMAINS, SOURCES, STAGES } from "./types";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** One contact as it appears in a backup file. */
export const contactSchema = z.object({
  id: z.uuid(),
  domain: z.enum(DOMAINS),
  name: z.string().trim().min(1).max(120),
  phone: z.string().max(40).nullable(),
  email: z.string().max(200).nullable(),
  source: z.enum(SOURCES),
  notes: z.string().max(10000).nullable(),
  stage: z.enum(STAGES),
  amount: z.number().nonnegative().nullable(),
  follow_up_on: day.nullable(),
  is_teep: z.boolean(),
  closed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const backupSchema = z.object({
  format: z.literal("nadav-crm"),
  version: z.literal(1),
  exported_at: z.string(),
  contacts: z.array(contactSchema),
});

export type Backup = z.infer<typeof backupSchema>;
