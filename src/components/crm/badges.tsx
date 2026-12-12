import { formatDay } from "@/lib/crm/dates";

/** The TEEP mark: the one deliberately loud tag in the development domain. */
export function TeepBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-teep-soft px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-teep" dir="ltr">
      TEEP
    </span>
  );
}

/** Follow-up date chip: red when overdue, amber when today. */
export function FollowUpChip({ day, today }: { day: string | null; today: string }) {
  if (!day) return null;
  const tone = day < today ? "bg-red-50 text-bad" : day === today ? "bg-amber-50 text-warn" : "bg-slate-100 text-muted";
  const label = day < today ? "באיחור" : day === today ? "היום" : null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs tabular-nums ${tone}`}>
      {label && <span className="font-medium">{label}</span>}
      <span dir="ltr">{formatDay(day)}</span>
    </span>
  );
}
