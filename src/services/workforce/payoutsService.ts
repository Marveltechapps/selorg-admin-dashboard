import type { PayoutRun, PayoutRunDetail, PayoutWorkforce } from "@/types/workforce";

export interface PayoutsService {
  list(): Promise<PayoutRun[]>;
  get(id: string): Promise<PayoutRunDetail>;
  /** Locks a closed Monday–Sunday week's ledger into a run; one run per workforce per week. */
  generate(weekStart: string, workforce: PayoutWorkforce): Promise<PayoutRun>;
  approveRun(id: string): Promise<PayoutRun>;
}

const HUB_OFFSET_MS = 330 * 60000;
const DAY_MS = 86400000;

/** Monday (hub date, YYYY-MM-DD) of the most recent fully closed week, then the `count - 1` before it. */
export function closedWeekStarts(count: number, now: Date = new Date()): string[] {
  const hubNow = new Date(now.getTime() + HUB_OFFSET_MS);
  const dow = (hubNow.getUTCDay() + 6) % 7;
  const thisMonday = Date.UTC(hubNow.getUTCFullYear(), hubNow.getUTCMonth(), hubNow.getUTCDate()) - dow * DAY_MS;
  return Array.from({ length: count }, (_, i) => new Date(thisMonday - (i + 1) * 7 * DAY_MS).toISOString().slice(0, 10));
}

/** "28 Sep – 4 Oct 2026" */
export function weekLabel(weekStart: string): string {
  const monday = new Date(`${weekStart}T00:00:00Z`);
  const sunday = new Date(monday.getTime() + 6 * DAY_MS);
  const fmt = (d: Date, year: boolean) =>
    d.toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });
  return `${fmt(monday, false)} – ${fmt(sunday, true)}`;
}
