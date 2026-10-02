import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_RIDER_DIRECTORY, SEED_PICKER_DIRECTORY } from "@/services/workforce/directorySeed";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { DirectoryService, PickerActivity, PickerDetail } from "@/services/workforce/directoryService";

const riderTable = createMockTable<WorkforcePerson>("selorg.workforce.directory.rider", SEED_RIDER_DIRECTORY);
const pickerTable = createMockTable<WorkforcePerson>("selorg.workforce.directory.picker", SEED_PICKER_DIRECTORY);

function tableFor(kind: WorkerKind) {
  return kind === "rider" ? riderTable : pickerTable;
}

export const mockDirectoryService: DirectoryService = {
  async list(kind) {
    await mockDelay();
    return tableFor(kind).all();
  },

  async getById(kind, id): Promise<PickerDetail> {
    await mockDelay(180);
    const person = tableFor(kind).all().find((p) => p.id === id);
    if (!person) throw new MockApiError(`${kind} ${id} not found`);
    return { ...person, faceImageUrl: null, faceVerificationStatus: "pending", documents: [] };
  },

  async getActivity(_id, month): Promise<PickerActivity> {
    await mockDelay(180);
    const monthKey = month ?? new Date().toISOString().slice(0, 7);
    return {
      month: monthKey,
      monthKey,
      serverNow: new Date().toISOString(),
      hhdLinked: false,
      live: { onDuty: false, checkInAt: null, shiftSeconds: 0, workedSeconds: 0, shiftWindow: null, break: null },
      summary: {
        daysPresent: 0, halfDays: 0, absentDays: 0, lateDays: 0, workedMinutes: 0, overtimeMinutes: 0,
        breakMinutes: 0, breakOverrunMinutes: 0, overrunBreaks: 0, ordersPicked: 0, unitsPicked: 0, avgPickSeconds: null, onTimePct: null,
      },
      calendar: [],
      sessions: [],
      orders: [],
    };
  },

  async setStatus(kind, id, status, tab) {
    await mockDelay(220);
    let updated: WorkforcePerson | undefined;
    tableFor(kind).update((rows) =>
      rows.map((p) => {
        if (p.id !== id) return p;
        updated = { ...p, status, tab };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`${kind} ${id} not found`);
    return updated;
  },
};
