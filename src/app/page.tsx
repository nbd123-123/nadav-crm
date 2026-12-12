import { CrmApp } from "@/components/crm/crm-app";

// Per-user data behind sign-in: never prerender.
export const dynamic = "force-dynamic";

/** The whole CRM is one client screen; proxy.ts has already checked sign-in. */
export default function Home() {
  return <CrmApp />;
}
