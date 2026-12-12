"use client";

import { useContext } from "react";
import { toast } from "sonner";
import { whatsappUrl } from "@/lib/crm/phone";
import { DemoModeContext } from "./demo-context";

/** Green WhatsApp button that opens a chat with the contact; disabled when the number is unusable. */
export function WhatsAppButton({ phone, compact = false }: { phone: string | null; compact?: boolean }) {
  const demo = useContext(DemoModeContext);
  const href = whatsappUrl(phone);
  const size = compact ? "size-8" : "h-9 px-3";
  const cls = `inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-sm font-medium ${size}`;
  if (!href) {
    return (
      <span className={`${cls} cursor-not-allowed bg-slate-100 text-slate-400`} title="אין מספר תקין">
        <WaIcon />{!compact && "וואטסאפ"}
      </span>
    );
  }
  if (demo) {
    return (
      <button type="button" onClick={(e) => { e.stopPropagation(); toast("בגרסה האמיתית: נפתחת שיחת וואטסאפ עם הלקוח"); }}
        className={`${cls} bg-[#25D366] text-white hover:bg-[#1ebe5b]`} aria-label="וואטסאפ (הדגמה)" title="וואטסאפ">
        <WaIcon />{!compact && "וואטסאפ"}
      </button>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}
      className={`${cls} bg-[#25D366] text-white hover:bg-[#1ebe5b]`} aria-label="פתח שיחת וואטסאפ" title="וואטסאפ">
      <WaIcon />{!compact && "וואטסאפ"}
    </a>
  );
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z" />
    </svg>
  );
}
