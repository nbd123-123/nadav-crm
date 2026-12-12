import { describe, expect, it } from "vitest";
import { callToday, dashboardStats } from "./stats";
import type { Contact } from "./types";

function c(over: Partial<Contact>): Contact {
  return {
    id: Math.random().toString(36), domain: "dev", name: "x", phone: null, email: null, source: "manual",
    notes: null, stage: "new", amount: null, follow_up_on: null, is_teep: false, closed_at: null,
    created_at: "2026-12-01T10:00:00Z", updated_at: "2026-12-01T10:00:00Z", ...over,
  };
}

describe("dashboardStats", () => {
  it("counts leads, open deals, value and wins this month", () => {
    const s = dashboardStats(
      [
        c({ stage: "new", amount: 1000 }),
        c({ stage: "proposal", amount: 5000, is_teep: true }),
        c({ stage: "won", amount: 7000, closed_at: "2026-12-03T09:00:00Z" }),
        c({ stage: "won", amount: 9000, closed_at: "2026-11-20T09:00:00Z" }),
        c({ stage: "lost", amount: 4000 }),
      ],
      "2026-12-12",
    );
    expect(s).toEqual({ newLeads: 1, openDeals: 2, pipelineValue: 6000, wonThisMonth: 1, wonThisMonthValue: 7000, teepOpen: 1 });
  });

  it("uses Israel time for the month boundary", () => {
    // 22:30 UTC on Nov 30 is already Dec 1 in Israel.
    const s = dashboardStats([c({ stage: "won", closed_at: "2026-11-30T22:30:00Z" })], "2026-12-01");
    expect(s.wonThisMonth).toBe(1);
  });
});

describe("callToday", () => {
  it("lists open deals due today or earlier, overdue first", () => {
    const list = callToday(
      [
        c({ name: "today", follow_up_on: "2026-12-12" }),
        c({ name: "late", follow_up_on: "2026-12-10" }),
        c({ name: "later", follow_up_on: "2026-12-20" }),
        c({ name: "closed", stage: "won", follow_up_on: "2026-12-01" }),
        c({ name: "none" }),
      ],
      "2026-12-12",
    );
    expect(list.map((i) => [i.contact.name, i.overdue])).toEqual([["late", true], ["today", false]]);
  });
});
