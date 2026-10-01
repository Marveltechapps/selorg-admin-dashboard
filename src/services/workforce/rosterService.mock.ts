import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_ROSTER_ENTRIES } from "@/services/workforce/rosterSeed";
import type { RosterEntry } from "@/types/workforce";
import type { RosterService, RosterListResult, AvailablePicker } from "@/services/workforce/rosterService";

const table = createMockTable<RosterEntry>("selorg.workforce.roster", SEED_ROSTER_ENTRIES);

function buildKpis(entries: RosterEntry[]) {
  const today = entries.filter((e) => e.tab === "Today");
  const rosteredToday = today.reduce((s, e) => s + parseInt(e.assigned, 10), 0);
  const confirmed = today.reduce((s, e) => s + parseInt(e.confirmed, 10), 0);
  const unfilled = today.reduce((s, e) => s + parseInt(e.gap, 10), 0);
  const totalTarget = today.reduce((s, e) => s + parseInt(e.target, 10), 0);
  const swapRequests = entries.filter((e) => e.tab === "Swap requests").length;
  return {
    rosteredToday,
    confirmed,
    unfilled,
    noShows: 0,
    swapRequests,
    fillRate: totalTarget > 0 ? Math.round((rosteredToday / totalTarget) * 100) : 0,
  };
}

export const mockRosterService: RosterService = {
  async list(_date?: string): Promise<RosterListResult> {
    await mockDelay();
    const entries = table.all();
    return { entries, kpis: buildKpis(entries) };
  },

  async availablePickers(_shiftName: string): Promise<AvailablePicker[]> {
    await mockDelay(150);
    return [
      { id: "mock-p1", name: "Demo Picker 1", phone: "9000000001", location: "DS-01", alreadyAssigned: false },
      { id: "mock-p2", name: "Demo Picker 2", phone: "9000000002", location: "DS-02", alreadyAssigned: false },
    ];
  },

  async assign(_pickerId: string, shiftName: string, _shiftTime?: string, _rosterDate?: string): Promise<void> {
    await mockDelay(200);
    table.update((rows) =>
      rows.map((r) => {
        if (r.shift !== shiftName) return r;
        return { ...r, assigned: String(parseInt(r.assigned, 10) + 1), gap: String(Math.max(0, parseInt(r.gap, 10) - 1)) };
      })
    );
  },

  async remove(_pickerId: string, shiftName: string): Promise<void> {
    await mockDelay(200);
    table.update((rows) =>
      rows.map((r) => {
        if (r.shift !== shiftName) return r;
        return { ...r, assigned: String(Math.max(0, parseInt(r.assigned, 10) - 1)), gap: String(parseInt(r.gap, 10) + 1) };
      })
    );
  },

  async approveSwap(id) {
    await mockDelay(220);
    let updated: RosterEntry | undefined;
    table.update((rows) =>
      rows.map((r) => {
        if (r.id !== id || r.tab !== "Swap requests") return r;
        updated = { ...r, status: { label: "Approved", tone: "green" } };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Swap request ${id} not found`);
    return updated;
  },

  async fillGap(id) {
    await mockDelay(220);
    let updated: RosterEntry | undefined;
    table.update((rows) =>
      rows.map((r) => {
        if (r.id !== id) return r;
        const assigned = parseInt(r.assigned, 10) + 1;
        const target = parseInt(r.target, 10);
        const gap = Math.max(0, target - assigned);
        updated = {
          ...r,
          assigned: String(assigned),
          gap: String(gap),
          status: gap === 0 ? { label: "Fully staffed", tone: "green" } : r.status,
        };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Roster entry ${id} not found`);
    return updated;
  },
};
