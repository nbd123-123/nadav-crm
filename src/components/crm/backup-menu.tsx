"use client";

import { Download, FileSpreadsheet, MoreVertical, QrCode, Unplug, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { importPlan, parseBackup, toBackupJson, toCsv } from "@/lib/crm/backup";
import { todayIL } from "@/lib/crm/dates";
import { DOMAIN_LABEL, type Contact, type Domain } from "@/lib/crm/types";

type Props = {
  all: Contact[];
  domain: Domain;
  onImport: (rows: Contact[]) => Promise<boolean>;
  onDisconnect: () => void;
  onPairPhone: () => void;
};

/** Export (JSON backup of everything, CSV of this domain), import of a JSON backup, disconnect this device. */
export function BackupMenu({ all, domain, onImport, onDisconnect, onPairPhone }: Props) {
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function exportJson() {
    download(`crm-backup-${todayIL()}.json`, toBackupJson(all), "application/json");
    setOpen(false);
  }
  function exportCsv() {
    download(`crm-${domain}-${todayIL()}.csv`, toCsv(all.filter((c) => c.domain === domain)), "text/csv;charset=utf-8");
    setOpen(false);
  }
  async function importFile(file: File) {
    try {
      const rows = parseBackup(await file.text());
      const { added, updated } = importPlan(rows, all);
      if (!confirm(`לייבא ${rows.length} רשומות?\n${added} חדשות, ${updated} יעודכנו (יידרסו בגרסה מהקובץ).\nשום רשומה לא תימחק.`)) return;
      if (await onImport(rows)) toast.success(`יובאו ${rows.length} רשומות`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const item = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-sm hover:bg-slate-100";
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="btn-ghost p-2" aria-label="תפריט" aria-expanded={open}>
        <MoreVertical className="size-5" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="card absolute end-0 z-20 mt-1 w-60 p-1 shadow-lg">
            <button className={item} onClick={exportJson}><Download className="size-4" /> ייצוא גיבוי מלא (JSON)</button>
            <button className={item} onClick={exportCsv}><FileSpreadsheet className="size-4" /> ייצוא {DOMAIN_LABEL[domain]} לאקסל (CSV)</button>
            <button className={item} onClick={() => { setOpen(false); fileRef.current?.click(); }}><Upload className="size-4" /> ייבוא מגיבוי (JSON)</button>
            <hr className="my-1 border-line" />
            <button className={item} onClick={() => { setOpen(false); onPairPhone(); }}><QrCode className="size-4" /> חיבור טלפון (קוד QR)</button>
            <button className={item} onClick={() => { setOpen(false); onDisconnect(); }}><Unplug className="size-4" /> ניתוק המכשיר</button>
          </div>
        </>
      )}
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void importFile(f); }} />
    </div>
  );
}

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}
