import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_RIDER_APPLICATIONS, SEED_PICKER_APPLICATIONS } from "@/services/approvals/seed";
import type { ApprovalApplication, WorkerKind, PickerVerificationData, ReviewerOption, ActionLogEntry } from "@/types/approval";
import type { ApprovalService } from "@/services/approvals/approvalService";

const mockLogs: Record<string, ActionLogEntry[]> = {};

const riderTable = createMockTable<ApprovalApplication>("selorg.approvals.rider", SEED_RIDER_APPLICATIONS);
const pickerTable = createMockTable<ApprovalApplication>("selorg.approvals.picker", SEED_PICKER_APPLICATIONS);

function tableFor(kind: WorkerKind) {
  return kind === "rider" ? riderTable : pickerTable;
}

function updateApplication(kind: WorkerKind, id: string, patch: Partial<ApprovalApplication>): ApprovalApplication {
  let updated: ApprovalApplication | undefined;
  tableFor(kind).update((rows) =>
    rows.map((a) => {
      if (a.id !== id) return a;
      updated = { ...a, ...patch };
      return updated;
    })
  );
  if (!updated) throw new MockApiError(`Application ${id} not found`);
  return updated;
}

export const mockApprovalService: ApprovalService = {
  async list(kind) {
    await mockDelay();
    return tableFor(kind).all();
  },

  async decide(kind, id, decision, note) {
    await mockDelay(300);
    const application = tableFor(kind).all().find((a) => a.id === id);
    if (!application) throw new MockApiError(`Application ${id} not found`);
    const status =
      decision === "Approve"
        ? { label: "Approved", tone: "green" as const }
        : decision === "Reject"
          ? { label: "Rejected", tone: "grey" as const }
          : decision === "Start review"
            ? { label: "Under review", tone: "amber" as const }
            : { label: "Documents required", tone: "red" as const };
    const notes = note ? [...application.notes, note] : application.notes;
    const updated = updateApplication(kind, id, { status, notes });
    if (!mockLogs[id]) mockLogs[id] = [];
    mockLogs[id].unshift({ id: String(Date.now()), action: decision.toUpperCase().replace(/ /g, "_"), details: { note: note || null }, createdAt: new Date().toISOString() });
    return updated;
  },

  async assignReviewer(kind, id, reviewer) {
    await mockDelay(220);
    return updateApplication(kind, id, { reviewer, status: { label: "Under review", tone: "amber" } });
  },

  async getVerificationData(_kind, _pickerId): Promise<PickerVerificationData> {
    await mockDelay(200);
    return { documents: [], faceImageUrl: null, faceVerificationStatus: "pending", vehicleCheckStatus: "pending" };
  },

  async reviewDocument(_kind, _pickerId, _docId, _action, _rejectionReason) {
    await mockDelay(200);
  },

  async overrideFaceVerification(_kind, _pickerId, _action) {
    await mockDelay(200);
  },

  async updateVehicleCheck(_kind, _pickerId, _action) {
    await mockDelay(200);
  },

  async requestInformation(kind, pickerId, items, message) {
    await mockDelay(200);
    updateApplication(kind, pickerId, { status: { label: "DOCS_REQUIRED", tone: "red" } });
    if (!mockLogs[pickerId]) mockLogs[pickerId] = [];
    mockLogs[pickerId].unshift({ id: String(Date.now()), action: "DOCS_REQUIRED", details: { items, message }, createdAt: new Date().toISOString() });
  },

  async getAvailableReviewers(_kind, _pickerId): Promise<ReviewerOption[]> {
    await mockDelay(200);
    return [
      { id: "r1", name: "Store Ops · Nisha", email: "nisha@selorg.in", role: "store_ops" },
      { id: "r2", name: "Store Ops · Divya", email: "divya@selorg.in", role: "store_ops" },
      { id: "r3", name: "Store Ops · Sanjay", email: "sanjay@selorg.in", role: "store_ops" },
    ];
  },

  async getActionLogs(_kind, pickerId): Promise<ActionLogEntry[]> {
    await mockDelay(150);
    return mockLogs[pickerId] ?? [];
  },
};
