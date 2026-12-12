"use client";

import { useEffect, useState } from "react";
import { formatILS } from "@/lib/crm/money";
import { STAGES, STAGE_LABEL, type Contact, type Stage } from "@/lib/crm/types";
import { ContactCard } from "./contact-card";

type Props = {
  contacts: Contact[];
  today: string;
  onOpen: (c: Contact) => void;
  onMove: (id: string, stage: Stage) => void;
  /** Demo tour: which stage tab the phone layout should show. */
  focusStage?: Stage;
};

/** Sales board. Desktop (lg+): six columns with drag and drop. Phone: one tab per stage, move from the card. */
export function Board({ contacts, today, onOpen, onMove, focusStage }: Props) {
  const [tab, setTab] = useState<Stage>("new");
  useEffect(() => { if (focusStage) setTab(focusStage); }, [focusStage]); // eslint-disable-line react-hooks/set-state-in-effect -- follows the tour
  const [over, setOver] = useState<Stage | null>(null);
  const byStage = (s: Stage) => contacts.filter((c) => c.stage === s);
  const total = (s: Stage) => byStage(s).reduce((sum, c) => sum + (c.amount ?? 0), 0);

  return (
    <>
      {/* Phone and tablet */}
      <div className="lg:hidden">
        <div className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 pb-1">
          {STAGES.map((s) => (
            <button key={s} onClick={() => setTab(s)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${tab === s ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-line bg-white"}`}>
              {STAGE_LABEL[s]} <span className="tabular-nums opacity-70">{byStage(s).length}</span>
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {byStage(tab).map((c) => <ContactCard key={c.id} contact={c} today={today} onOpen={onOpen} onMove={onMove} />)}
          {byStage(tab).length === 0 && <p className="py-10 text-center text-muted">אין כרטיסים בשלב הזה.</p>}
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden gap-3 lg:grid lg:grid-cols-6">
        {STAGES.map((s) => (
          <section key={s}
            onDragOver={(e) => { e.preventDefault(); setOver(s); }}
            onDragLeave={() => setOver((o) => (o === s ? null : o))}
            onDrop={(e) => { e.preventDefault(); setOver(null); onMove(e.dataTransfer.getData("text/plain"), s); }}
            className={`flex min-h-[60vh] flex-col rounded-xl p-2 transition ${over === s ? "bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]" : "bg-slate-100/70"}`}>
            <header className="mb-2 px-1">
              <div className="flex items-center justify-between text-sm font-semibold">
                {STAGE_LABEL[s]} <span className="tabular-nums text-muted">{byStage(s).length}</span>
              </div>
              {total(s) > 0 && <div className="text-xs tabular-nums text-muted">{formatILS(total(s))}</div>}
            </header>
            <div className="flex flex-col gap-2">
              {byStage(s).map((c) => <ContactCard key={c.id} contact={c} today={today} onOpen={onOpen} draggable />)}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
