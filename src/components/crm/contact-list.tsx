"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatILS } from "@/lib/crm/money";
import { SOURCES, SOURCE_LABEL, STAGES, STAGE_LABEL, type Contact, type Domain, type Source, type Stage } from "@/lib/crm/types";
import { FollowUpChip, TeepBadge } from "./badges";
import { WhatsAppButton } from "./whatsapp-button";

type Props = { domain: Domain; contacts: Contact[]; today: string; onOpen: (c: Contact) => void };

/** Searchable, filterable list. Cards on the phone, a table on wide screens. */
export function ContactList({ domain, contacts, today, onOpen }: Props) {
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<Stage | "">("");
  const [source, setSource] = useState<Source | "">("");
  const [teepOnly, setTeepOnly] = useState(false);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return contacts.filter((c) =>
      (!stage || c.stage === stage) && (!source || c.source === source) && (!teepOnly || c.is_teep) &&
      (!needle || [c.name, c.phone, c.email, c.notes].some((v) => v?.toLowerCase().includes(needle))));
  }, [contacts, q, stage, source, teepOnly]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute start-3 top-2.5 size-4 text-muted" />
          <input className="field ps-9" placeholder="חיפוש שם, טלפון, מייל, הערות" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="field w-auto" value={stage} onChange={(e) => setStage(e.target.value as Stage | "")} aria-label="שלב">
          <option value="">כל השלבים</option>
          {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
        </select>
        <select className="field w-auto" value={source} onChange={(e) => setSource(e.target.value as Source | "")} aria-label="מקור">
          <option value="">כל המקורות</option>
          {SOURCES.map((s) => <option key={s} value={s}>{SOURCE_LABEL[s]}</option>)}
        </select>
        {domain === "dev" && (
          <label className={`btn cursor-pointer border ${teepOnly ? "border-teep bg-teep-soft text-teep" : "border-line bg-white"}`}>
            <input type="checkbox" className="sr-only" checked={teepOnly} onChange={(e) => setTeepOnly(e.target.checked)} />
            רק <span dir="ltr">TEEP</span>
          </label>
        )}
      </div>

      <p className="text-sm text-muted tabular-nums">{rows.length} אנשי קשר</p>

      <ul className="space-y-2 md:hidden">
        {rows.map((c) => (
          <li key={c.id} className="card flex items-center gap-3 p-3" onClick={() => onOpen(c)}>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-semibold">{c.name}{c.is_teep && <TeepBadge />}</div>
              <div className="text-sm text-muted">{STAGE_LABEL[c.stage]} · {SOURCE_LABEL[c.source]}</div>
              {c.phone && <div className="text-sm text-muted" dir="ltr">{c.phone}</div>}
            </div>
            <WhatsAppButton phone={c.phone} compact />
          </li>
        ))}
      </ul>

      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-start text-muted">
            <tr>{["שם", "טלפון", "מייל", "מקור", "שלב", "סכום", "מעקב", ""].map((h) => <th key={h} className="px-3 py-2.5 text-start font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} onClick={() => onOpen(c)} className="cursor-pointer border-b border-line last:border-0 hover:bg-slate-50">
                <td className="px-3 py-2.5 font-medium"><span className="flex items-center gap-1.5">{c.name}{c.is_teep && <TeepBadge />}</span></td>
                <td className="px-3 py-2.5 tabular-nums"><span dir="ltr">{c.phone}</span></td>
                <td className="max-w-48 truncate px-3 py-2.5"><span dir="ltr">{c.email}</span></td>
                <td className="px-3 py-2.5">{SOURCE_LABEL[c.source]}</td>
                <td className="px-3 py-2.5">{STAGE_LABEL[c.stage]}</td>
                <td className="px-3 py-2.5 tabular-nums">{c.amount != null ? formatILS(c.amount) : ""}</td>
                <td className="px-3 py-2.5"><FollowUpChip day={c.follow_up_on} today={today} /></td>
                <td className="px-3 py-2.5"><WhatsAppButton phone={c.phone} compact /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p className="py-10 text-center text-muted">לא נמצאו אנשי קשר.</p>}
    </div>
  );
}
