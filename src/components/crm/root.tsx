"use client";

import { useEffect, useState } from "react";
import { clearConnection, loadConnection, saveConnection } from "@/lib/crm/connection";
import { readPairingHash } from "@/lib/crm/pairing";
import type { Connection } from "@/lib/github/repo-file";
import { ConnectScreen } from "./connect-screen";
import { CrmApp } from "./crm-app";

/** Shows the connect screen until this device has a GitHub connection, then the CRM. */
export function Root() {
  const [conn, setConn] = useState<Connection | null | undefined>(undefined); // undefined = not read yet
  const [reason, setReason] = useState<string>();

  useEffect(() => {
    // Opened from the "connect phone" QR code: take the key from the fragment, then wipe it from the URL and history.
    const paired = readPairingHash(window.location.hash);
    if (paired) {
      saveConnection(paired);
      history.replaceState(null, "", window.location.pathname + window.location.search);
    } else if (window.location.hash.startsWith("#connect=")) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setConn(loadConnection()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, []);

  if (conn === undefined) return null;
  if (!conn) return <ConnectScreen onConnected={setConn} error={reason} />;
  return (
    <CrmApp
      conn={conn}
      onDisconnect={(why) => { clearConnection(); setReason(why); setConn(null); }}
    />
  );
}
