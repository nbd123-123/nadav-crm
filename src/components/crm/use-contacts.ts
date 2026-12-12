"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { parseBackup, toBackup } from "@/lib/crm/backup";
import type { Op } from "@/lib/crm/store";
import type { Contact } from "@/lib/crm/types";
import { GitHubError, readJsonFile, writeJsonFile, type Connection } from "@/lib/github/repo-file";

type Remote = { contacts: Contact[]; sha: string | null };

/**
 * The contact list, stored as one JSON file in the private data repo.
 * Changes show at once (optimistic), are saved one after another, and on a conflict with another
 * device the same operation is re-applied on top of the newer file. Reloads when the window regains focus.
 */
export function useContacts(conn: Connection) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<GitHubError | null>(null);
  const remote = useRef<Remote>({ contacts: [], sha: null });
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const pending = useRef(0);

  const fetchRemote = useCallback(async (): Promise<Remote> => {
    const file = await readJsonFile<unknown>(conn);
    const list = file.data == null ? [] : safeParse(file.data);
    return { contacts: list, sha: file.sha };
  }, [conn]);

  const reload = useCallback(async () => {
    if (pending.current) return; // never overwrite changes that are still being saved
    try {
      remote.current = await fetchRemote();
      setContacts(remote.current.contacts);
      setError(null);
    } catch (e) {
      setError(e instanceof GitHubError ? e : new GitHubError("other", String(e)));
    } finally {
      setLoading(false);
    }
  }, [fetchRemote]);

  useEffect(() => {
    void reload(); // initial load from GitHub
    const onFocus = () => void reload();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [reload]);

  /** Apply a change now and queue its save. Resolves false if it could not be saved. */
  const mutate = useCallback((op: Op, message: string): Promise<boolean> => {
    setContacts((list) => op(list));
    pending.current += 1;
    setSaving(true);
    const run = queue.current.then(async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const next = op(remote.current.contacts);
          const sha = await writeJsonFile(conn, toBackup(next), remote.current.sha, message);
          remote.current = { contacts: next, sha };
          return true;
        } catch (e) {
          if (!(e instanceof GitHubError && e.kind === "conflict")) throw e;
          remote.current = await fetchRemote(); // another device saved first: retry on its version
        }
      }
      throw new GitHubError("conflict", "השמירה התנגשה שוב ושוב בשינויים ממכשיר אחר");
    });
    queue.current = run.catch(() => undefined);
    return run
      .then(() => true, (e: unknown) => {
        toast.error(`השינוי לא נשמר: ${e instanceof Error ? e.message : e}`);
        return false;
      })
      .finally(() => {
        pending.current -= 1;
        if (pending.current === 0) {
          setContacts(remote.current.contacts); // the saved truth, including other devices' changes
          setSaving(false);
        }
      });
  }, [conn, fetchRemote]);

  return { contacts, loading, saving, error, reload, mutate };
}

/** A data file that fails validation must never be overwritten: stop with a clear error instead. */
function safeParse(data: unknown): Contact[] {
  try {
    return parseBackup(JSON.stringify(data));
  } catch {
    throw new GitHubError("other", "קובץ הנתונים בריפו פגום. שחזר גרסה קודמת שלו מההיסטוריה ב-GitHub.");
  }
}
