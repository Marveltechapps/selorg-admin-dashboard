import { beforeEach, describe, expect, it } from "vitest";
import { mockPayoutsService } from "@/services/workforce/payoutsService.mock";
import { closedWeekStarts, weekLabel } from "@/services/workforce/payoutsService";

describe("mockPayoutsService", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("approves a current run row awaiting approval", async () => {
    const runs = await mockPayoutsService.list();
    const target = runs.find((r) => r.tab === "Current run" && r.status.label === "Awaiting approval")!;
    expect(target).toBeDefined();

    const updated = await mockPayoutsService.approveRun(target.id);
    expect(updated.status.label).toBe("Approved");
  });

  it("throws for an unknown run id", async () => {
    await expect(mockPayoutsService.approveRun("current-run-unknown")).rejects.toThrow();
  });

  it("generates one run per workforce per week and blocks duplicates", async () => {
    const run = await mockPayoutsService.generate("2026-09-28", "rider");
    expect(run).toMatchObject({ workforce: "Riders", weekStart: "2026-09-28", tab: "Current run" });
    await expect(mockPayoutsService.generate("2026-09-28", "rider")).rejects.toThrow(/already exists/);
    await expect(mockPayoutsService.generate("2026-09-28", "picker")).resolves.toMatchObject({ workforce: "Pickers" });
  });
});

describe("closedWeekStarts", () => {
  it("starts from the last fully closed IST week", () => {
    // Wed 7 Oct 2026 10:00 IST
    expect(closedWeekStarts(2, new Date("2026-10-07T04:30:00Z"))).toEqual(["2026-09-28", "2026-09-21"]);
    // Sun 4 Oct 23:30 IST — the week of 28 Sep is still open
    expect(closedWeekStarts(1, new Date("2026-10-04T18:00:00Z"))).toEqual(["2026-09-21"]);
  });

  it("labels the week Monday to Sunday", () => {
    expect(weekLabel("2026-09-28")).toMatch(/^28 Sept? – 4 Oct 2026$/);
  });
});
