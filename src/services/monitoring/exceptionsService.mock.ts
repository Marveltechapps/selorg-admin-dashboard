import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_EXCEPTIONS, EXCEPTION_OWNER_OPTIONS } from "@/services/monitoring/exceptionsSeed";
import { ESCALATION_TARGETS, EXCEPTION_RESOLUTIONS, type ExceptionCase } from "@/types/monitoring";
import type { ExceptionsService } from "@/services/monitoring/exceptionsService";

const table = createMockTable<ExceptionCase>("selorg.monitoring.exceptions", SEED_EXCEPTIONS);
const OWNERS = EXCEPTION_OWNER_OPTIONS.map((name, i) => ({ id: `owner-${i + 1}`, name }));

function change(id: string, apply: (e: ExceptionCase) => ExceptionCase): ExceptionCase {
  let updated: ExceptionCase | undefined;
  table.update((rows) =>
    rows.map((e) => {
      if (e.id !== id) return e;
      if (e.category === "Resolved") throw new MockApiError("This exception was already resolved");
      updated = apply(e);
      return updated;
    })
  );
  if (!updated) throw new MockApiError(`Exception ${id} not found`);
  return updated;
}

const now = () => new Date().toISOString();

export const mockExceptionsService: ExceptionsService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async owners() {
    await mockDelay(100);
    return OWNERS;
  },

  async acknowledge(id) {
    await mockDelay(200);
    return change(id, (e) => {
      if (e.acknowledgedAt) throw new MockApiError(`Already acknowledged by ${e.acknowledgedBy}`);
      return { ...e, acknowledgedBy: "You", acknowledgedAt: now(), status: { label: "Acknowledged", tone: "amber" } };
    });
  },

  async assignOwner(id, ownerId) {
    await mockDelay(200);
    const owner = OWNERS.find((o) => o.id === ownerId);
    if (!owner) throw new MockApiError("That user is not an active Exception Centre user");
    return change(id, (e) => ({ ...e, owner: owner.name, ownerId: owner.id }));
  },

  async resolve(id, resolution, note) {
    await mockDelay(200);
    return change(id, (e) => ({
      ...e,
      category: "Resolved",
      escalated: false,
      status: { label: "Resolved", tone: "green" },
      resolvedBy: "You",
      resolvedAt: now(),
      resolution: EXCEPTION_RESOLUTIONS[resolution],
      resolutionNote: note,
    }));
  },

  async escalate(id, escalateTo, reason) {
    await mockDelay(200);
    const target = ESCALATION_TARGETS[escalateTo];
    return change(id, (e) => ({
      ...e,
      escalated: true,
      escalatedTo: target,
      escalatedAt: now(),
      escalationReason: reason,
      status: { label: `Escalated · ${target}`, tone: "red" },
    }));
  },
};
