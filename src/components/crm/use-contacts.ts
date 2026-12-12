"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Contact, ContactInput, Stage } from "@/lib/crm/types";

const COLUMNS =
  "id, domain, name, phone, email, source, notes, stage, amount, follow_up_on, is_teep, closed_at, created_at, updated_at";

/** All contacts of the signed-in user (both domains), with create / update / delete / import. Refetches on focus. */
export function useContacts() {
  const supabase = useMemo(() => createClient(), []);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from("contacts").select(COLUMNS).order("created_at", { ascending: false });
    if (error) toast.error("טעינת הנתונים נכשלה");
    else setContacts((data ?? []).map(normalize));
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch from an external store
    void reload();
    const onFocus = () => void reload();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [reload]);

  const create = useCallback(async (input: ContactInput) => {
    const { data, error } = await supabase.from("contacts").insert(input).select(COLUMNS).single();
    if (error) return fail("השמירה נכשלה");
    setContacts((list) => [normalize(data), ...list]);
    toast.success("נשמר");
    return true;
  }, [supabase]);

  const update = useCallback(async (id: string, patch: Partial<ContactInput>) => {
    const { data, error } = await supabase.from("contacts").update(patch).eq("id", id).select(COLUMNS).single();
    if (error) return fail("השמירה נכשלה");
    setContacts((list) => list.map((c) => (c.id === id ? normalize(data) : c)));
    return true;
  }, [supabase]);

  /** Optimistic stage move: the card jumps at once and moves back if the save fails. */
  const moveStage = useCallback(async (id: string, stage: Stage) => {
    const previous = contacts.find((c) => c.id === id)?.stage;
    if (!previous || previous === stage) return;
    const setStage = (s: Stage) => setContacts((list) => list.map((c) => (c.id === id ? { ...c, stage: s } : c)));
    setStage(stage);
    if (!(await update(id, { stage }))) setStage(previous);
  }, [contacts, update]);

  const remove = useCallback(async (id: string) => {
    const { error } = await supabase.from("contacts").delete().eq("id", id);
    if (error) return fail("המחיקה נכשלה");
    setContacts((list) => list.filter((c) => c.id !== id));
    toast.success("נמחק");
    return true;
  }, [supabase]);

  /** Upsert rows from a backup by id. Never deletes. */
  const importMany = useCallback(async (rows: Contact[]) => {
    for (let i = 0; i < rows.length; i += 500) {
      const { error } = await supabase.from("contacts").upsert(rows.slice(i, i + 500), { onConflict: "id" });
      if (error) return fail("הייבוא נכשל באמצע. הנתונים שכבר יובאו נשמרו.");
    }
    await reload();
    return true;
  }, [supabase, reload]);

  return { contacts, loading, reload, create, update, moveStage, remove, importMany };
}

/** numeric columns arrive as strings from PostgREST. */
function normalize(row: Record<string, unknown>): Contact {
  const c = row as unknown as Contact;
  return { ...c, amount: c.amount == null ? null : Number(c.amount) };
}

function fail(message: string): false {
  toast.error(message);
  return false;
}
