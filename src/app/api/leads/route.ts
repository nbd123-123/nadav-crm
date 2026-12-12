import { NextResponse } from "next/server";
import { appendLeadNote, findDuplicate, leadSchema, newContactFromLead, parseOrigins } from "@/lib/crm/lead-intake";
import { todayIL } from "@/lib/crm/dates";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Public endpoint the two websites' contact forms post to (docs/design.md, "קליטת לידים").
 * CORS-limited to LEAD_ALLOWED_ORIGINS, rate-limited per hashed IP, saved for LEAD_OWNER_ID.
 */

const PER_IP_LIMIT = 5;
const PER_IP_WINDOW_MIN = 10;
const DAILY_LIMIT = 200;

export async function OPTIONS(request: Request) {
  const cors = corsHeaders(request);
  return cors ? new NextResponse(null, { status: 204, headers: cors }) : new NextResponse(null, { status: 403 });
}

export async function POST(request: Request) {
  const cors = corsHeaders(request);
  if (!cors) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: cors });

  const owner = process.env.LEAD_OWNER_ID;
  if (!owner) return reply({ ok: false, error: "not configured" }, 503);

  const parsed = leadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ ok: false, error: "invalid" }, 400);
  const lead = parsed.data;
  if (lead._honey) return reply({ ok: true }); // bot: pretend success, store nothing

  const db = createAdminClient();
  const ipHash = await hashIp(request);
  if (await overLimit(db, ipHash)) return reply({ ok: false, error: "rate" }, 429);
  await db.from("lead_intake_events").insert({ ip_hash: ipHash });

  const { data: existing, error: readError } = await db
    .from("contacts").select("id, domain, phone, notes").eq("owner_id", owner).eq("domain", lead.site);
  if (readError) return reply({ ok: false, error: "db" }, 500);

  const duplicate = findDuplicate(lead, existing ?? []);
  const { error } = duplicate
    ? await db.from("contacts")
        .update({ notes: appendLeadNote(duplicate.notes, lead), follow_up_on: todayIL() })
        .eq("id", duplicate.id).eq("owner_id", owner)
    : await db.from("contacts").insert({ ...newContactFromLead(lead), owner_id: owner });
  if (error) return reply({ ok: false, error: "db" }, 500);
  return reply({ ok: true });
}

function corsHeaders(request: Request): Record<string, string> | null {
  const origin = request.headers.get("origin");
  if (!origin || !parseOrigins(process.env.LEAD_ALLOWED_ORIGINS).includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

async function hashIp(request: Request): Promise<string> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const data = new TextEncoder().encode(`${process.env.LEAD_IP_SALT ?? ""}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Buffer.from(digest).toString("hex");
}

async function overLimit(db: ReturnType<typeof createAdminClient>, ipHash: string): Promise<boolean> {
  const since = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
  const [perIp, daily] = await Promise.all([
    db.from("lead_intake_events").select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash).gte("created_at", since(PER_IP_WINDOW_MIN)),
    db.from("lead_intake_events").select("id", { count: "exact", head: true }).gte("created_at", since(24 * 60)),
  ]);
  return (perIp.count ?? 0) >= PER_IP_LIMIT || (daily.count ?? 0) >= DAILY_LIMIT;
}
