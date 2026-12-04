// Working days, Monday to Friday, with no holiday list (owner, Dec 4, 2026, for the SGSI answer C7: Basic 3 and Full analysis 7 working
// days). Used for the suggested due date on the job order form and for turnaround on the dashboard. Dates are plain yyyy-mm-dd in the
// lab's calendar.

const DAY = 86_400_000;
const at = (iso: string) => new Date(`${iso}T00:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
/** Saturday or Sunday. */
export const isWeekend = (date: string) => { const d = at(date).getUTCDay(); return d === 0 || d === 6; };

/** The date `n` working days after `from`: the day itself does not count, weekends are skipped. */
export function addWorkingDays(from: string, n: number): string {
  let d = at(from), left = Math.max(0, Math.floor(n));
  while (left > 0) {
    d = new Date(d.getTime() + DAY);
    if (!isWeekend(iso(d))) left--;
  }
  return iso(d);
}

/** Working days from `from` to `to`: the days after `from` up to and including `to` that are Monday to Friday (0 for the same day). */
export function workingDaysBetween(from: string, to: string): number {
  if (to <= from) return 0;
  let n = 0;
  for (let d = at(from).getTime() + DAY, end = at(to).getTime(); d <= end; d += DAY) if (!isWeekend(iso(new Date(d)))) n++;
  return n;
}
