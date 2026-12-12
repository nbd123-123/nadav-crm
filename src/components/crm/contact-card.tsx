"use client";

import { useContext } from "react";
import { formatILS } from "@/lib/crm/money";
import { STAGES, STAGE_LABEL, type Contact, type Stage } from "@/lib/crm/types";
import { FollowUpChip, TeepBadge } from "./badges";
import { HighlightContext } from "./demo-context";
import { WhatsAppButton } from "./whatsapp-button";

type Props = {
  contact: Contact;
  today: string;
  onOpen: (c: Contact) => void;
  /** Shown on touch screens, where cards cannot be dragged. */
  onMove?: (id: string, stage: Stage) => void;
  draggable?: boolean;
};

/** Compact deal card for the board and the "call today" list. */
export function ContactCard({ contact: c, today, onOpen, onMove, draggable }: Props) {
  const spotlight = useContext(HighlightContext) === c.id;
  return (
    <div
      role="button"
      tabIndex={0}
      draggable={draggable}
      onDragStart={(e) => { e.dataTransfer.setData("text/plain", c.id); e.dataTransfer.effectAllowed = "move"; }}
      onClick={() => onOpen(c)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(c)}
      className={`card block w-full p-3 text-start shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition hover:border-slate-300 ${draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"} ${spotlight ? "spotlight" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold">{c.name}</span>
            {c.is_teep && <TeepBadge />}
          </div>
          {c.amount != null && <div className="mt-0.5 text-sm tabular-nums text-muted">{formatILS(c.amount)}</div>}
        </div>
        <WhatsAppButton phone={c.phone} compact />
      </div>
      {(c.follow_up_on || onMove) && (
        <div className="mt-2 flex items-center justify-between gap-2">
          <FollowUpChip day={c.follow_up_on} today={today} />
          {onMove && (
            <select
              aria-label="העבר לשלב"
              value={c.stage}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onMove(c.id, e.target.value as Stage)}
              className="ms-auto rounded-md border border-line bg-white px-1.5 py-1 text-xs"
            >
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
            </select>
          )}
        </div>
      )}
    </div>
  );
}
