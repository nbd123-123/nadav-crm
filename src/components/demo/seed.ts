/** Made-up contacts for the public demo, dated relative to today so the dashboard always looks alive. */
import { todayIL } from "@/lib/crm/dates";
import type { Contact, Domain, Source, Stage } from "@/lib/crm/types";

type Row = [name: string, stage: Stage, amount: number | null, followUp: number | null, source: Source, notes?: string, teep?: boolean];

const DEV: Row[] = [
  ["אורית שמש · קליניקה", "new", 6500, 0, "website", "אתר תדמית + זימון תורים"],
  ["רועי גבאי", "new", null, 1, "whatsapp", "שאל על בוט לוואטסאפ"],
  ["משרד הנדסה לוינסון", "intro", 18000, -1, "referral", "רוצים לחסוך זמן בהכנת מודלים", true],
  ["מאפיית הכיכר", "intro", 4800, 2, "instagram", "חנות אונליין קטנה"],
  ["יעל דגן · עו\"ד", "proposal", 9500, 0, "website", "נשלחה הצעה, מחכה לתשובה"],
  ["סטודיו פילאטיס גל", "proposal", 7200, 3, "referral"],
  ["קונסטרוקציה בע\"מ", "negotiation", 32000, -2, "manual", "רוצים הנחה על 3 משתמשים", true],
  ["אבי מוסך השרון", "negotiation", 5400, 4, "whatsapp", "אוטומציה לתזכורות טיפולים"],
  ["דניאל פרץ · נדל\"ן", "won", 14000, null, "website", "נחתם, מתחילים בשבוע הבא"],
  ["רשת גני ילדים אילן", "won", 11500, null, "referral"],
  ["תומר כהן", "lost", 3000, null, "instagram", "בחר פתרון מדף"],
  ["ספא מים חיים", "new", 8000, 5, "website"],
  ["מהנדסת שירה בן עמי", "intro", 12000, 1, "manual", "הדגמה ביום חמישי", true],
];

const PHOTO: Row[] = [
  ["משפחת אלמוג", "new", 1800, 0, "website", "צילומי משפחה בחוף, ספטמבר"],
  ["נועה ואיתי · חתונה", "intro", 9500, -1, "instagram", "חתונה בגליל, 180 אורחים"],
  ["בר מצווה לעידו", "proposal", 4200, 0, "referral"],
  ["קפה רוזה", "proposal", 2600, 2, "whatsapp", "צילומי תפריט ומקום"],
  ["מותג אופנה LUNA", "negotiation", 7800, 1, "instagram", "קמפיין קולקציית חורף"],
  ["הדר ויונתן · הריון", "won", 1500, null, "website"],
  ["חברת הייטק נובה", "won", 6400, null, "manual", "צילומי צוות לאתר"],
  ["משפחת קרמר", "lost", 1200, null, "website", "דחו לשנה הבאה"],
  ["סטודיו לעיצוב שחר", "new", 3200, 3, "website", "תיק עבודות לאדריכלית"],
  ["מיכל · יום הולדת 40", "intro", 2200, 4, "whatsapp"],
];

/** Fresh demo data. Phone numbers are fake; WhatsApp buttons in the demo do not open chats. */
export function demoContacts(now: Date = new Date()): Contact[] {
  const day = (offset: number) => todayIL(new Date(now.getTime() + offset * 864e5));
  const build = (domain: Domain, rows: Row[], seed: number): Contact[] =>
    rows.map(([name, stage, amount, followUp, source, notes, teep], i) => {
      const created = new Date(now.getTime() - (i * 2 + 1) * 864e5).toISOString();
      return {
        id: `demo-${domain}-${i}`,
        domain,
        name,
        phone: `05${(seed + i) % 9}-${String(1000000 + ((seed * 7919 + i * 104729) % 8999999)).slice(0, 7)}`,
        email: null,
        source,
        notes: notes ?? null,
        stage,
        amount,
        follow_up_on: followUp == null ? null : day(followUp),
        is_teep: domain === "dev" && Boolean(teep),
        closed_at: stage === "won" ? new Date(now.getTime() - (i + 1) * 3600e3).toISOString() : null,
        created_at: created,
        updated_at: created,
      };
    });
  return [...build("photo", PHOTO, 3), ...build("dev", DEV, 5)];
}
