"use client";

import { useEffect, useState } from "react";
import { clearConnection, loadConnection } from "@/lib/crm/connection";
import type { Connection } from "@/lib/github/repo-file";
import { ConnectScreen } from "./connect-screen";
import { CrmApp } from "./crm-app";

/** Shows the connect screen until this device has a GitHub connection, then the CRM. */
export function Root() {
  const [conn, setConn] = useState<Connection | null | undefined>(undefined); // undefined = not read yet
  const [reason, setReason] = useState<string>();

  useEffect(() => setConn(loadConnection()), []); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser

  if (conn === undefined) return null;
  if (!conn) return <ConnectScreen onConnected={setConn} error={reason} />;
  return (
    <CrmApp
      conn={conn}
      onDisconnect={(why) => { clearConnection(); setReason(why); setConn(null); }}
    />
  );
}
