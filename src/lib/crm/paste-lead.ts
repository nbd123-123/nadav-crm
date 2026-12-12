/**
 * Read a lead out of text pasted from the FormSubmit email (or any message): name, phone, email, message.
 * The result only pre-fills the contact form; the user checks it before saving.
 */

export type PastedLead = { name: string; phone: string; email: string; message: string };

const LABELS: Record<keyof PastedLead, string[]> = {
  name: ["name", "שם", "full name", "שם מלא"],
  phone: ["phone", "טלפון", "tel", "נייד"],
  email: ["email", "e-mail", "mail", "מייל", "אימייל", "דוא\"ל"],
  message: ["message", "הודעה", "על מה תרצו לדבר", "פרטים"],
};

export function parsePastedLead(text: string): PastedLead {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const found: PastedLead = { name: "", phone: "", email: "", message: "" };

  lines.forEach((line, i) => {
    for (const key of Object.keys(LABELS) as (keyof PastedLead)[]) {
      if (found[key]) continue;
      const label = LABELS[key].find((l) => line.toLowerCase().replace(/[:\-–\t]+\s*$/, "").trim() === l || line.toLowerCase().startsWith(l + ":") || line.toLowerCase().startsWith(l + "\t"));
      if (!label) continue;
      const inline = line.slice(label.length).replace(/^[\s:\-–\t]+/, "").trim();
      found[key] = inline || (lines[i + 1] && !isLabel(lines[i + 1]) ? lines[i + 1] : "");
    }
  });

  found.email ||= text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] ?? "";
  found.phone ||= text.match(/(?:\+?972|0)[\s-]?\d{1,2}[\s-]?\d{3}[\s-]?\d{4}/)?.[0] ?? "";
  return found;
}

function isLabel(line: string): boolean {
  const l = line.toLowerCase().replace(/[:\-–\t]+\s*$/, "").trim();
  return Object.values(LABELS).some((labels) => labels.includes(l));
}
