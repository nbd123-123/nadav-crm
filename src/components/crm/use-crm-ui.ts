"use client";

import { useEffect, useState } from "react";
import type { Contact, Domain } from "@/lib/crm/types";

export type View = "home" | "board" | "list";
export type Editing = Contact | null | "new";

/** Screen state of the CRM (domain, view, open dialog). Lifted out so the demo tour can drive it. */
export function useCrmUi({ rememberDomain, initialDomain = "dev" }: { rememberDomain: boolean; initialDomain?: Domain }) {
  const [domain, setDomainState] = useState<Domain>(initialDomain);
  const [view, setView] = useState<View>("home");
  const [editing, setEditing] = useState<Editing>(null);

  useEffect(() => {
    if (!rememberDomain) return;
    const saved = localStorage.getItem("crm-domain");
    if (saved === "dev" || saved === "photo") setDomainState(saved); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, [rememberDomain]);

  const setDomain = (d: Domain) => {
    setDomainState(d);
    if (rememberDomain) localStorage.setItem("crm-domain", d);
  };

  return { domain, setDomain, view, setView, editing, setEditing };
}

export type CrmUi = ReturnType<typeof useCrmUi>;
