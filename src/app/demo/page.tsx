import type { Metadata } from "next";
import { DemoRoot } from "@/components/demo/demo-root";

const base = process.env.PAGES_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: new URL("https://nbd123-123.github.io"),
  title: "הדגמה: CRM ללידים ועסקאות",
  description: "לקוח משאיר פרטים באתר, והליד נכנס ישר ל-CRM. הדגמה חיה, אפשר לנסות.",
  openGraph: {
    title: "הדגמה: CRM ללידים ועסקאות",
    description: "לקוח משאיר פרטים באתר, והליד נכנס ישר ל-CRM. הדגמה חיה, אפשר לנסות.",
    url: `${base}/demo/`,
    locale: "he_IL",
    type: "website",
    images: [{ url: `${base}/og-demo.png`, width: 1200, height: 630, alt: "מסך ה-CRM עם לידים ועסקאות" }],
  },
};

/** Public demo page, safe to share: made-up data, nothing is saved, no GitHub connection. */
export default function DemoPage() {
  return <DemoRoot />;
}
