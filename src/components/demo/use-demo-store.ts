"use client";

import { useCallback, useState } from "react";
import type { Op } from "@/lib/crm/store";
import type { CrmStore } from "../crm/crm-store";
import { demoContacts } from "./seed";

/** In-memory data source for the demo: same interface as the GitHub one, nothing leaves the browser. */
export function useDemoStore(): CrmStore & { reset: () => void } {
  const [contacts, setContacts] = useState(() => demoContacts());
  const mutate = useCallback(async (op: Op) => {
    setContacts((list) => op(list));
    return true;
  }, []);
  const reset = useCallback(() => setContacts(demoContacts()), []);
  return { contacts, loading: false, saving: false, error: null, reload: async () => {}, mutate, reset };
}
