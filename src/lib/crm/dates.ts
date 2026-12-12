/** Date helpers pinned to Israel time, so "today" is the same on the phone and on the server. */

const TZ = "Asia/Jerusalem";

/** Today's date in Israel as YYYY-MM-DD. */
export function todayIL(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** The YYYY-MM month of a timestamp, in Israel time. */
export function monthIL(at: Date): string {
  return todayIL(at).slice(0, 7);
}

/** A YYYY-MM-DD date as a short Hebrew label: 12.12.26. */
export function formatDay(day: string): string {
  const [y, m, d] = day.split("-");
  return `${Number(d)}.${Number(m)}.${y.slice(2)}`;
}
