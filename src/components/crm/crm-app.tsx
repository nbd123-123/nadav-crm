"use client";

import { CloudCheck, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { importContacts } from "@/lib/crm/store";
import type { Connection } from "@/lib/github/repo-file";
import { BackupMenu } from "./backup-menu";
import { CrmView } from "./crm-view";
import { PairPhoneDialog } from "./pair-phone-dialog";
import { useContacts } from "./use-contacts";
import { useCrmUi } from "./use-crm-ui";

type Props = { conn: Connection; onDisconnect: (reason?: string) => void };

/** The real CRM: screens on top of the private GitHub data repo. */
export function CrmApp({ conn, onDisconnect }: Props) {
  const crm = useContacts(conn);
  const ui = useCrmUi({ rememberDomain: true });
  const [pairing, setPairing] = useState(false);

  useEffect(() => {
    if (crm.error?.kind === "auth") onDisconnect(crm.error.message); // revoked or expired token: ask for a new one
  }, [crm.error, onDisconnect]);

  return (
    <>
      <CrmView
        crm={crm}
        ui={ui}
        headerEnd={
          <>
            <span className="px-1 text-muted" title={crm.saving ? "שומר..." : "נשמר ב-GitHub"} aria-live="polite">
              {crm.saving ? <LoaderCircle className="size-4 animate-spin" /> : <CloudCheck className="size-4" />}
            </span>
            <BackupMenu all={crm.contacts} domain={ui.domain}
              onImport={(rows) => crm.mutate(importContacts(rows), `ייבוא ${rows.length} רשומות`)}
              onDisconnect={() => confirm("לנתק את המכשיר? תצטרך להדביק שוב את המפתח.") && onDisconnect()}
              onPairPhone={() => setPairing(true)} />
          </>
        }
      />
      <PairPhoneDialog conn={conn} open={pairing} onClose={() => setPairing(false)} />
    </>
  );
}
