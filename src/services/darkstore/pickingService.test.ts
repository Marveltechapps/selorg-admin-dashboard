import { beforeEach, describe, expect, it } from "vitest";
import { mockPickingService } from "@/services/darkstore/pickingService.mock";

describe("mockPickingService", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("derives a picking stage that matches each order's progress", async () => {
    const orders = await mockPickingService.list();
    expect(orders.length).toBeGreaterThan(0);
    for (const o of orders) {
      if (o.tab === "Picked") expect(o.stage).toBe("Picked");
      if (o.stage === "Pending pick") expect(o.picked).toBe(0);
    }
  });
});
