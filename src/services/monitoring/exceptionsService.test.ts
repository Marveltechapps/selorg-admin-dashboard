import { beforeEach, describe, expect, it } from "vitest";
import { mockExceptionsService } from "@/services/monitoring/exceptionsService.mock";

describe("mockExceptionsService", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("assigns an exception to a listed owner", async () => {
    const [target] = await mockExceptionsService.list();
    const [owner] = await mockExceptionsService.owners();

    const updated = await mockExceptionsService.assignOwner(target!.id, owner!.id);
    expect(updated.owner).toBe(owner!.name);
    expect(updated.ownerId).toBe(owner!.id);
  });

  it("rejects an owner that is not in the list", async () => {
    const [target] = await mockExceptionsService.list();
    await expect(mockExceptionsService.assignOwner(target!.id, "nobody")).rejects.toThrow();
  });

  it("acknowledges once, then refuses a second acknowledge", async () => {
    const [target] = await mockExceptionsService.list();
    const updated = await mockExceptionsService.acknowledge(target!.id);
    expect(updated.status.label).toBe("Acknowledged");
    expect(updated.acknowledgedAt).toBeTruthy();
    await expect(mockExceptionsService.acknowledge(target!.id)).rejects.toThrow(/Already acknowledged/);
  });

  it("escalates, then resolves into the Resolved list and blocks further actions", async () => {
    const [target] = await mockExceptionsService.list();
    const escalated = await mockExceptionsService.escalate(target!.id, "ops_lead", "Customer waiting over an hour");
    expect(escalated.escalated).toBe(true);
    expect(escalated.status.label).toBe("Escalated · Ops lead");

    const resolved = await mockExceptionsService.resolve(target!.id, "refunded", "Refund issued to UPI");
    expect(resolved.category).toBe("Resolved");
    expect(resolved.resolution).toBe("Refund issued");
    expect(resolved.escalated).toBe(false);
    await expect(mockExceptionsService.escalate(target!.id, "finance", "Second attempt here")).rejects.toThrow(/resolved/);
  });

  it("throws for an unknown exception id", async () => {
    await expect(mockExceptionsService.acknowledge("EXC-0000")).rejects.toThrow();
  });
});
