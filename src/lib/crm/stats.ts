/** Dashboard numbers and the "call today" list, computed from one domain's contacts. */
import { monthIL } from "./dates";
import { isOpen, type Contact } from "./types";

export type DashboardStats = {
  newLeads: number;
  openDeals: number;
  pipelineValue: number;
  wonThisMonth: number;
  wonThisMonthValue: number;
  teepOpen: number;
};

/** The headline numbers for the main screen. `today` is YYYY-MM-DD in Israel. */
export function dashboardStats(contacts: Contact[], today: string): DashboardStats {
  const month = today.slice(0, 7);
  const open = contacts.filter((c) => isOpen(c.stage));
  const won = contacts.filter((c) => c.stage === "won" && c.closed_at && monthIL(new Date(c.closed_at)) === month);
  return {
    newLeads: contacts.filter((c) => c.stage === "new").length,
    openDeals: open.length,
    pipelineValue: sum(open),
    wonThisMonth: won.length,
    wonThisMonthValue: sum(won),
    teepOpen: open.filter((c) => c.is_teep).length,
  };
}

export type CallItem = { contact: Contact; overdue: boolean };

/** Open deals whose follow-up date is today or earlier, most overdue first. */
export function callToday(contacts: Contact[], today: string): CallItem[] {
  return contacts
    .filter((c) => isOpen(c.stage) && c.follow_up_on && c.follow_up_on <= today)
    .sort((a, b) => a.follow_up_on!.localeCompare(b.follow_up_on!) || a.name.localeCompare(b.name, "he"))
    .map((contact) => ({ contact, overdue: contact.follow_up_on! < today }));
}

function sum(list: Contact[]): number {
  return list.reduce((total, c) => total + (c.amount ?? 0), 0);
}
