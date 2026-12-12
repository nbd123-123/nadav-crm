"use client";

import { Camera, Check } from "lucide-react";

export type LandingForm = { name: string; phone: string; email: string; message: string };
export const EMPTY_FORM: LandingForm = { name: "", phone: "", email: "", message: "" };

type Props = {
  form: LandingForm;
  onChange: (f: LandingForm) => void;
  onSubmit: () => void;
  /** Field the tour is typing into, to show a focus ring. */
  focus?: keyof LandingForm | "send" | null;
  sent: boolean;
};

/** A made-up business's landing page with a "leave your details" form; submitting it adds a lead to the demo CRM. */
export function LandingMock({ form, onChange, onSubmit, focus, sent }: Props) {
  const field = (key: keyof LandingForm, label: string, type = "text", dir?: "ltr") => (
    <label className="grid gap-1 text-sm text-stone-300">
      {label}
      <input
        type={type}
        dir={dir}
        value={form[key]}
        onChange={(e) => onChange({ ...form, [key]: e.target.value })}
        className={`rounded-lg border bg-stone-900/70 px-3 py-2.5 text-[15px] text-white outline-none transition ${focus === key ? "border-amber-400 ring-2 ring-amber-400/30" : "border-stone-700 focus:border-amber-400"}`}
      />
    </label>
  );

  return (
    <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top,#3b2a1a_0%,#141210_55%)] text-white">
      <header className="mx-auto flex max-w-5xl items-center gap-2 px-5 py-5">
        <Camera className="size-5 text-amber-400" />
        <span className="font-bold tracking-wide">סטודיו אור</span>
        <span className="ms-auto rounded-full border border-stone-600 px-2.5 py-0.5 text-xs text-stone-400">דף נחיתה לדוגמה</span>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-5 pb-40 pt-4 md:grid-cols-2 md:items-center md:pt-12">
        <section>
          <p className="text-sm text-amber-400">צילום משפחה · אירועים · עסקים</p>
          <h1 className="mt-2 text-4xl font-bold leading-tight md:text-5xl">רגעים שנשארים<br />לתמיד.</h1>
          <p className="mt-4 max-w-md text-stone-300">השאירו פרטים ונחזור אליכם עוד היום עם הצעה מותאמת.</p>
          <div className="mt-6 grid max-w-sm grid-cols-3 gap-2 opacity-90" aria-hidden="true">
            {["#7c5a3a", "#3f4a5a", "#6b3f3f"].map((c) => <div key={c} className="aspect-[3/4] rounded-lg" style={{ background: `linear-gradient(160deg, ${c}, #1c1917)` }} />)}
          </div>
        </section>

        <section className="rounded-2xl border border-stone-700/70 bg-stone-950/60 p-5 shadow-2xl backdrop-blur md:p-6">
          {sent ? (
            <div className="grid place-items-center gap-3 py-12 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-amber-400 text-stone-950"><Check className="size-7" /></span>
              <p className="text-xl font-bold">תודה! קיבלנו את הפרטים</p>
              <p className="text-sm text-stone-400">נחזור אליכם עוד היום.</p>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="grid gap-3">
              <h2 className="text-lg font-bold">השאירו פרטים</h2>
              {field("name", "שם")}
              {field("phone", "טלפון", "tel", "ltr")}
              {field("email", "מייל", "email", "ltr")}
              {field("message", "על מה תרצו לדבר?")}
              <button
                disabled={!form.name.trim()}
                className={`mt-1 rounded-lg bg-amber-400 py-3 font-bold text-stone-950 transition disabled:opacity-50 ${focus === "send" ? "scale-[0.97] ring-4 ring-amber-400/40" : "hover:bg-amber-300"}`}>
                שליחה
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
