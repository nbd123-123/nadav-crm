"use client";

import QRCode from "qrcode";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pairingUrl } from "@/lib/crm/pairing";
import type { Connection } from "@/lib/github/repo-file";

/** Shows a QR code that connects a phone with this device's key: scan it with the phone's camera. */
export function PairPhoneDialog({ conn, open, onClose }: { conn: Connection; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [svg, setSvg] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      void QRCode.toString(pairingUrl(window.location.href, conn), { type: "svg", margin: 1, errorCorrectionLevel: "M" }).then(setSvg);
    } else if (!open && d.open) {
      d.close();
      setSvg(""); // drop the QR (it holds the key) once closed
    }
  }, [open, conn]);

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(92vw,26rem)] rounded-2xl bg-white p-0 shadow-xl">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="text-lg font-bold">חיבור טלפון</h2>
        <button onClick={onClose} className="btn-ghost p-2" aria-label="סגירה"><X className="size-5" /></button>
      </div>
      <div className="space-y-4 p-5 text-sm">
        <ol className="list-decimal space-y-1 ps-5">
          <li>פתח את המצלמה בטלפון וכוון אותה לקוד.</li>
          <li>לחץ על הקישור שמופיע. הטלפון יתחבר לבד.</li>
          <li>בטלפון: שיתוף ← <b>הוסף למסך הבית</b>.</li>
        </ol>
        <div className="mx-auto aspect-square w-full max-w-64 rounded-xl border border-line p-2 [&>svg]:size-full"
          dangerouslySetInnerHTML={{ __html: svg }} aria-label="קוד QR לחיבור הטלפון" role="img" />
        <p className="rounded-lg bg-amber-50 p-2 text-warn">הקוד מכיל את מפתח הגישה. אל תצלם אותו ואל תשלח אותו. סגור את החלון כשסיימת.</p>
      </div>
    </dialog>
  );
}
