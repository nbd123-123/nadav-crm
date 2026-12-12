"use client";

import { Kanban, LayoutDashboard, Plus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { todayIL } from "@/lib/crm/dates";
import { createClient } from "@/lib/supabase/client";
import { DOMAINS, DOMAIN_LABEL, type Contact, type Domain } from "@/lib/crm/types";
import { BackupMenu } from "./backup-menu";
import { Board } from "./board";
import { ContactDialog } from "./contact-dialog";
import { ContactList } from "./contact-list";
import { Dashboard } from "./dashboard";
import { useContacts } from "./use-contacts";

type View = "home" | "board" | "list";
const VIEWS: { id: View; label: string; Icon: typeof Users }[] = [
  { id: "home", label: "ראשי", Icon: LayoutDashboard },
  { id: "board", label: "לוח", Icon: Kanban },
  { id: "list", label: "לקוחות", Icon: Users },
];

/** App shell: domain switch, view tabs (bottom bar on the phone), and the contact dialog. */
export function CrmApp() {
  const crm = useContacts();
  const router = useRouter();
  const [domain, setDomain] = useDomain();
  const [view, setView] = useState<View>("home");
  const [editing, setEditing] = useState<Contact | null | "new">(null);
  const today = todayIL();
  const contacts = useMemo(() => crm.contacts.filter((c) => c.domain === domain), [crm.contacts, domain]);

  const signOut = async () => { await createClient().auth.signOut(); router.replace("/login"); router.refresh(); };
  const open = (c: Contact) => setEditing(c);

  return (
    <div data-domain={domain} className="min-h-dvh pb-40 sm:pb-24 lg:pb-8">
      <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-2.5">
          <span className="text-lg font-bold">CRM</span>
          <div className="flex rounded-lg bg-slate-100 p-0.5" role="tablist" aria-label="תחום">
            {DOMAINS.map((d) => (
              <button key={d} role="tab" aria-selected={domain === d} onClick={() => setDomain(d)} data-domain={d}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${domain === d ? "bg-white text-[var(--accent)] shadow-sm" : "text-muted"}`}>
                {DOMAIN_LABEL[d]}
              </button>
            ))}
          </div>
          <nav className="ms-4 hidden gap-1 lg:flex">
            {VIEWS.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setView(id)}
                className={`btn ${view === id ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-muted hover:bg-slate-100"}`}>
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-1">
            <button onClick={() => setEditing("new")} className="btn-primary hidden sm:inline-flex"><Plus className="size-4" /> ליד חדש</button>
            <BackupMenu all={crm.contacts} domain={domain} onImport={crm.importMany} onSignOut={signOut} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-5">
        {crm.loading ? (
          <p className="py-20 text-center text-muted">טוען...</p>
        ) : view === "home" ? (
          <Dashboard domain={domain} contacts={contacts} today={today} onOpen={open} />
        ) : view === "board" ? (
          <Board contacts={contacts} today={today} onOpen={open} onMove={crm.moveStage} />
        ) : (
          <ContactList domain={domain} contacts={contacts} today={today} onOpen={open} />
        )}
      </main>

      {/* Phone: floating add button + bottom navigation */}
      <button onClick={() => setEditing("new")} aria-label="ליד חדש"
        className="fixed bottom-20 start-4 z-30 grid size-14 place-items-center rounded-full bg-[var(--accent)] text-white shadow-lg sm:hidden">
        <Plus className="size-6" />
      </button>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {VIEWS.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => setView(id)}
            className={`flex flex-col items-center gap-0.5 py-2 text-xs ${view === id ? "text-[var(--accent)]" : "text-muted"}`}>
            <Icon className="size-5" /> {label}
          </button>
        ))}
      </nav>

      <ContactDialog
        open={editing !== null}
        domain={domain}
        contact={editing === "new" ? null : editing}
        onClose={() => setEditing(null)}
        onSave={(input) => (editing && editing !== "new" ? crm.update(editing.id, input) : crm.create(input))}
        onDelete={crm.remove}
      />
    </div>
  );
}

/** The selected domain, remembered on this device. */
function useDomain(): [Domain, (d: Domain) => void] {
  const [domain, setDomain] = useState<Domain>("dev");
  useEffect(() => {
    const saved = localStorage.getItem("crm-domain");
    if (saved === "dev" || saved === "photo") setDomain(saved); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);
  return [domain, (d) => { setDomain(d); localStorage.setItem("crm-domain", d); }];
}
