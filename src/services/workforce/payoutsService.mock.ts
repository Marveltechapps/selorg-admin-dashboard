import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_PAYOUT_RUNS } from "@/services/workforce/payoutsSeed";
import type { PayoutRun } from "@/types/workforce";
import { weekLabel, type PayoutsService } from "@/services/workforce/payoutsService";

const table = createMockTable<PayoutRun>("selorg.workforce.payouts", SEED_PAYOUT_RUNS);

export const mockPayoutsService: PayoutsService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async get(id) {
    await mockDelay(120);
    const run = table.all().find((r) => r.id === id);
    if (!run) throw new MockApiError(`Payout run ${id} not found`);
    return { ...run, lines: [] };
  },

  async generate(weekStart, workforce) {
    await mockDelay(260);
    const label = workforce === "rider" ? "Riders" : "Pickers";
    if (table.all().some((r) => r.weekStart === weekStart && r.workforce === label)) {
      throw new MockApiError(`A ${workforce} payout run for ${weekLabel(weekStart)} already exists`);
    }
    const created: PayoutRun = {
      id: `run-${workforce}-${weekStart}`,
      run: `RUN-${weekStart}`,
      cycle: weekLabel(weekStart),
      weekStart,
      workforce: label,
      people: "0",
      gross: "₹0",
      deductions: "₹0",
      net: "₹0",
      status: { label: "Awaiting approval", tone: "amber" },
      tab: "Current run",
    };
    table.update((rows) => [created, ...rows]);
    return created;
  },

  async approveRun(id) {
    await mockDelay(260);
    let updated: PayoutRun | undefined;
    table.update((rows) =>
      rows.map((r) => {
        if (r.id !== id) return r;
        updated = { ...r, status: { label: "Approved", tone: "blue" } };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Payout run ${id} not found`);
    return updated;
  },
};
