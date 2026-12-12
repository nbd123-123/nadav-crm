"use client";

import { ClipboardPaste, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { parsePastedLead } from "@/lib/crm/paste-lead";
import { SOURCES, SOURCE_LABEL, STAGES, STAGE_LABEL, type Contact, type ContactInput, type Domain } from "@/lib/crm/types";
import { WhatsAppButton } from "./whatsapp-button";

type Props = {
  open: boolean;
  domain: Domain;
  contact: Contact | null; // null = new
  onClose: () => void;
  onSave: (input: ContactInput) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  /** Demo tour only: fields being "typed" into the form from outside. */
  draft?: Partial<ContactInput>;
};

const empty = (domain: Domain): ContactInput => ({
  domain, name: "", phone: "", email: "", source: "manual", notes: "", stage: "new", amount: null, follow_up_on: null, is_teep: false,
});

/** Add / edit a contact. Full screen on the phone, a centred panel on desktop. */
export function ContactDialog({ open, domain, contact, onClose, onSave, onDelete, draft }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<ContactInput>(empty(domain));
  const [busy, setBusy] = useState(false);
  const [pasting, setPasting] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setForm(contact ? { ...contact } : empty(domain));
      setPasting(false);
      d.showModal();
    } else if (!open && d.open) d.close();
  }, [open, contact, domain]);

  useEffect(() => {
    if (open && draft) setForm((f) => ({ ...f, ...draft })); // eslint-disable-line react-hooks/set-state-in-effect -- mirrors the tour's typing
  }, [open, draft]);

  /** Fill the form from text pasted out of the website-form email. */
  function fillFromPaste(text: string) {
    const lead = parsePastedLead(text);
    setForm((f) => ({
      ...f,
      name: lead.name || f.name,
      phone: lead.phone || f.phone,
      email: lead.email || f.email,
      notes: lead.message || f.notes,
      source: "website",
      follow_up_on: f.follow_up_on ?? new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" }),
    }));
    setPasting(false);
  }

  const set = <K extends keyof ContactInput>(key: K, value: ContactInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await onSave({
      ...form,
      name: form.name.trim(),
      phone: form.phone?.trim() || null,
      email: form.email?.trim() || null,
      notes: form.notes?.trim() || null,
      is_teep: form.domain === "dev" && form.is_teep,
    });
    setBusy(false);
    if (ok) onClose();
  }

  async function remove() {
    if (!contact || !confirm(`למחוק את ${contact.name}? אי אפשר לבטל.`)) return;
    if (await onDelete(contact.id)) onClose();
  }

  return (
    <dialog ref={ref} onClose={onClose} data-domain={domain}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 sm:m-auto sm:h-auto sm:max-h-[90dvh] sm:max-w-xl sm:rounded-2xl sm:shadow-xl">
      <form onSubmit={submit} className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-lg font-bold">{contact ? contact.name : "איש קשר חדש"}</h2>
          <button type="button" onClick={onClose} className="btn-ghost p-2" aria-label="סגירה"><X className="size-5" /></button>
        </header>

        <div className="grid flex-1 content-start gap-4 overflow-y-auto p-5 sm:grid-cols-2">
          {!contact && (pasting ? (
            <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
              הדבק כאן את המייל של הטופס מהאתר
              <textarea className="field min-h-28" autoFocus placeholder="name / phone / email / message ..."
                onPaste={(e) => { e.preventDefault(); fillFromPaste(e.clipboardData.getData("text")); }}
                onBlur={(e) => e.target.value && fillFromPaste(e.target.value)} />
            </label>
          ) : (
            <button type="button" onClick={() => setPasting(true)} className="btn border border-dashed border-line text-muted hover:bg-slate-50 sm:col-span-2">
              <ClipboardPaste className="size-4" /> הדבקת ליד מהמייל
            </button>
          ))}
          <Field label="שם *" full><input className="field" required maxLength={120} value={form.name} onChange={(e) => set("name", e.target.value)} autoFocus={!contact && !pasting} /></Field>
          <Field label="טלפון">
            <div className="flex gap-2">
              <input className="field" type="tel" dir="ltr" value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)} />
              <WhatsAppButton phone={form.phone} compact />
            </div>
          </Field>
          <Field label="מייל"><input className="field" type="email" dir="ltr" value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} /></Field>
          <Field label="מאיפה הגיע">
            <select className="field" value={form.source} onChange={(e) => set("source", e.target.value as ContactInput["source"])}>
              {SOURCES.map((s) => <option key={s} value={s}>{SOURCE_LABEL[s]}</option>)}
            </select>
          </Field>
          <Field label="שלב">
            <select className="field" value={form.stage} onChange={(e) => set("stage", e.target.value as ContactInput["stage"])}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
            </select>
          </Field>
          <Field label="סכום העסקה (₪)">
            <input className="field tabular-nums" type="number" min={0} step={1} inputMode="numeric" dir="ltr"
              value={form.amount ?? ""} onChange={(e) => set("amount", e.target.value === "" ? null : Number(e.target.value))} />
          </Field>
          <Field label="תזכורת למעקב">
            <input className="field" type="date" value={form.follow_up_on ?? ""} onChange={(e) => set("follow_up_on", e.target.value || null)} />
          </Field>
          {form.domain === "dev" && (
            <label className="flex items-center gap-2 self-end rounded-lg border border-line px-3 py-2 sm:col-span-2">
              <input type="checkbox" className="size-4 accent-teep" checked={form.is_teep} onChange={(e) => set("is_teep", e.target.checked)} />
              <span>קשור ל־<bdi dir="ltr" className="font-bold text-teep">TEEP</bdi></span>
            </label>
          )}
          <Field label="הערות" full><textarea className="field min-h-28" value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></Field>
        </div>

        <footer className="flex items-center gap-2 border-t border-line px-5 py-3">
          <button type="submit" className="btn-primary" disabled={busy}>{busy ? "שומר..." : "שמירה"}</button>
          <button type="button" className="btn-ghost" onClick={onClose}>ביטול</button>
          {contact && <button type="button" onClick={remove} className="btn-ghost ms-auto text-bad"><Trash2 className="size-4" /> מחיקה</button>}
        </footer>
      </form>
    </dialog>
  );
}

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <label className={`grid gap-1.5 text-sm font-medium ${full ? "sm:col-span-2" : ""}`}>
      {label}
      {children}
    </label>
  );
}
