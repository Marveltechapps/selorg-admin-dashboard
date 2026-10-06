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
  return {
    rosteredToday,
    confirmed,
    unfilled,
    noShows: 0,
    slots: today.length,
    fillRate: totalTarget > 0 ? Math.round((rosteredToday / totalTarget) * 100) : 0,
  };
}

function bump(id: string, delta: number) {
  let found = false;
  table.update((rows) =>
    rows.map((r) => {
      if (r.id !== id) return r;
      found = true;
      const assigned = Math.max(0, parseInt(r.assigned, 10) + delta);
      return { ...r, assigned: String(assigned), gap: String(Math.max(0, parseInt(r.target, 10) - assigned)) };
    })
  );
  if (!found) throw new MockApiError(`Shift ${id} not found`);
}

export const mockRosterService: RosterService = {
  async list(_date?: string): Promise<RosterListResult> {
    await mockDelay();
    const entries = table.all();
    return { entries, kpis: buildKpis(entries) };
  },

  async availablePickers(_shiftId: string): Promise<AvailablePicker[]> {
    await mockDelay(150);
    return [
      { id: "mock-p1", name: "Demo Picker 1", phone: "9000000001", location: "DS-01", alreadyAssigned: false },
      { id: "mock-p2", name: "Demo Picker 2", phone: "9000000002", location: "DS-02", alreadyAssigned: false },
    ];
  },

  async assign(shiftId) {
    await mockDelay(200);
    bump(shiftId, 1);
  },

  async swap(_pickerId, fromShiftId, toShiftId) {
    await mockDelay(200);
    bump(fromShiftId, -1);
    bump(toShiftId, 1);
  },

  async remove(shiftId) {
    await mockDelay(200);
    bump(shiftId, -1);
  },

  async remind(shiftId) {
    await mockDelay(120);
    const row = table.all().find((r) => r.id === shiftId);
    if (!row) throw new MockApiError(`Shift ${shiftId} not found`);
    return parseInt(row.assigned, 10);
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
};
