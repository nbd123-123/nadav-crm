"use client";

import { Globe, LayoutDashboard, Play, SkipForward } from "lucide-react";
import { useEffect, useRef } from "react";
import { DONE, STEPS } from "./tour-steps";

type Props = {
  step: number;
  scene: "site" | "crm";
  /** Changes when a modal opens, so the card is lifted above it again. */
  restackKey: unknown;
  onSkip: () => void;
  onReplay: () => void;
  onSite: () => void;
  onCrm: () => void;
};

/**
 * Floating caption of the demo. It lives in the top layer (popover) so it stays visible above the
 * full-screen contact dialog on phones.
 */
export function TourCard({ step, scene, restackKey, onSkip, onReplay, onSite, onCrm }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const running = step < DONE;

  useEffect(() => {
    const el = ref.current;
    if (!el?.showPopover) return;
    if (el.matches(":popover-open")) el.hidePopover();
    el.showPopover();
  }, [restackKey]);

  return (
    <div ref={ref} popover="manual" dir="rtl"
      className="m-0 mx-auto w-[min(100vw-1.5rem,32rem)] overflow-visible bg-transparent p-0 [inset:auto_0_5.25rem_0] lg:[inset:auto_0_1.5rem_0]">
      <div className="rounded-2xl bg-ink/95 p-4 text-white shadow-2xl backdrop-blur">
        {running ? (
          <>
            <div className="mb-2 flex items-center gap-1.5" aria-hidden="true">
              {STEPS.map((_, i) => (
                <span key={i} className={`h-1 flex-1 rounded-full transition ${i <= step ? "bg-white" : "bg-white/25"}`} />
              ))}
            </div>
            <p className="min-h-12 text-[15px] leading-snug" aria-live="polite">{STEPS[step]}</p>
            <div className="mt-2 flex items-center justify-between text-xs text-white/60">
              <span>הדגמה · הנתונים בדויים</span>
              <button onClick={onSkip} className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-white hover:bg-white/10">
                <SkipForward className="size-3.5" /> דלג ונסה בעצמך
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-[15px] font-medium">עכשיו תורך: הכל כאן פעיל.</p>
            <p className="mt-0.5 text-sm text-white/70">השאר פרטים באתר, הוסף ליד ידנית, גרור כרטיסים בלוח.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {scene === "crm" ? (
                <button onClick={onSite} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-ink">
                  <Globe className="size-4" /> לדף הנחיתה
                </button>
              ) : (
                <button onClick={onCrm} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-ink">
                  <LayoutDashboard className="size-4" /> ל-CRM
                </button>
              )}
              <button onClick={onReplay} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-white/90 ring-1 ring-white/25 hover:bg-white/10">
                <Play className="size-4" /> הפעל שוב
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
