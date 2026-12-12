"use client";

import { PhoneCall } from "lucide-react";
import { formatILS } from "@/lib/crm/money";
import { callToday, dashboardStats } from "@/lib/crm/stats";
import type { Contact, Domain } from "@/lib/crm/types";
import { ContactCard } from "./contact-card";

type Props = { domain: Domain; contacts: Contact[]; today: string; onOpen: (c: Contact) => void };

/** Main screen of one domain: headline numbers and who to call today. */
export function Dashboard({ domain, contacts, today, onOpen }: Props) {
  const s = dashboardStats(contacts, today);
  const calls = callToday(contacts, today);
  const tiles = [
    { label: "לידים חדשים", value: String(s.newLeads) },
    { label: "עסקאות פתוחות", value: String(s.openDeals) },
    { label: "שווי בתהליך", value: formatILS(s.pipelineValue) },
    { label: "נסגרו החודש", value: String(s.wonThisMonth), hint: s.wonThisMonthValue ? formatILS(s.wonThisMonthValue) : undefined },
  ];

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="card p-4">
            <div className="text-sm text-muted">{t.label}</div>
            <div className="mt-1 text-2xl font-bold tabular-nums sm:text-3xl">{t.value}</div>
            {t.hint && <div className="text-xs tabular-nums text-muted">{t.hint}</div>}
          </div>
        ))}
      </section>

      {domain === "dev" && (
        <div className="flex items-center gap-2 rounded-xl border border-teep/20 bg-teep-soft/50 px-4 py-2.5 text-sm text-teep">
          <span className="font-bold" dir="ltr">TEEP</span>
          <span>· {s.teepOpen} עסקאות פתוחות</span>
        </div>
      )}

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <PhoneCall className="size-5 text-[var(--accent)]" /> למי להתקשר היום
          <span className="text-sm font-normal text-muted tabular-nums">({calls.length})</span>
        </h2>
        {calls.length === 0 ? (
          <p className="card p-6 text-center text-muted">אין שיחות מתוכננות להיום.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {calls.map(({ contact }) => (
              <ContactCard key={contact.id} contact={contact} today={today} onOpen={onOpen} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
