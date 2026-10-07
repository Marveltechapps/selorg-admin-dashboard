import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() }));
vi.mock("@/lib/apiClient", () => ({ api }));

import { earningsCsv, payslipHtml, stallNetworkApi, type EarningRow } from "@/modules/stallNetwork/api";

const BASE = "/api/v1/admin/stall-network";

describe("stallNetworkApi", () => {
  beforeEach(() => Object.values(api).forEach((fn) => fn.mockReset().mockResolvedValue({})));

  it("drops blank filters from list queries", async () => {
    await stallNetworkApi.stalls({ q: "  ", status: "", areaId: "a1" });
    expect(api.get).toHaveBeenCalledWith(`${BASE}/stalls`, { q: undefined, status: undefined, areaId: "a1" });
  });

  it("posts lifecycle actions to their own endpoints", async () => {
    await stallNetworkApi.deactivateStall("s1", { reason: "site_lost", staffAction: "unassign", note: "Lease ended" });
    await stallNetworkApi.setStallStatus("s1", { status: "maintenance", reason: "Canopy" });
    await stallNetworkApi.assignEmployee("e1", { stallId: "s2" });
    await stallNetworkApi.unassignEmployee("e1");
    expect(api.post.mock.calls.map((c) => c[0])).toEqual([
      `${BASE}/stalls/s1/deactivate`,
      `${BASE}/stalls/s1/status`,
      `${BASE}/employees/e1/assign`,
      `${BASE}/employees/e1/unassign`,
    ]);
  });

  it("pages conversions and drops blank filters", async () => {
    await stallNetworkApi.conversions({ tab: "today", q: " ", areaId: "", page: 3 });
    expect(api.get).toHaveBeenCalledWith(`${BASE}/conversions`, { tab: "today", q: undefined, areaId: undefined, stallId: undefined, page: 3, limit: 25 });
  });

  it("routes ad lifecycle actions", async () => {
    await stallNetworkApi.publishAd("ad1");
    await stallNetworkApi.endAd("ad1", { reason: "low_roi", note: "Not converting" });
    await stallNetworkApi.deleteAd("ad1");
    expect(api.post.mock.calls.map((c) => c[0])).toEqual([`${BASE}/ads/ad1/publish`, `${BASE}/ads/ad1/end`]);
    expect(api.delete).toHaveBeenCalledWith(`${BASE}/ads/ad1`);
  });

  it("routes sample and incentive rule actions", async () => {
    await stallNetworkApi.recordDistribution("sa1", { qty: 5, date: "2026-10-07", interactions: 4 });
    await stallNetworkApi.reconcileSamples("sa1", { returned: 1, wastage: 0, note: "Closing batch" });
    await stallNetworkApi.activateRule("r1");
    await stallNetworkApi.expireRule("r1", { note: "Campaign over" });
    expect(api.post.mock.calls.map((c) => c[0])).toEqual([
      `${BASE}/samples/sa1/distributions`,
      `${BASE}/samples/sa1/reconcile`,
      `${BASE}/incentive-rules/r1/activate`,
      `${BASE}/incentive-rules/r1/expire`,
    ]);
  });

  it("routes earning approval and payment with the lock timestamp", async () => {
    await stallNetworkApi.approveEarning("e1", "2026-10-01T00:00:00.000Z");
    await stallNetworkApi.payEarning("e1", { paidOn: "2026-10-05", method: "upi", reference: "UTR1234" });
    expect(api.post.mock.calls).toEqual([
      [`${BASE}/earnings/e1/approve`, { updatedAt: "2026-10-01T00:00:00.000Z" }],
      [`${BASE}/earnings/e1/pay`, { paidOn: "2026-10-05", method: "upi", reference: "UTR1234" }],
    ]);
  });

  it("neutralises spreadsheet formulas in the earnings CSV and escapes the payslip", () => {
    const row = {
      code: "ER-00001",
      period: "2026-09",
      employee: { id: "e", code: "EMP-0001", name: '=HYPERLINK("x")' },
      areaName: "Velachery",
      stallCode: "CS-001",
      workedDays: 30,
      periodDays: 30,
      monthlySalary: 15000,
      fixedSalary: 15000,
      incentives: [],
      incentiveTotal: 150,
      deduction: 0,
      deductionNote: "",
      total: 15150,
      status: "paid",
      paidOn: "2026-10-05",
      paymentMethod: "upi",
      paymentRef: "UTR1",
      approvedBy: "<b>Fin</b>",
    } as unknown as EarningRow;
    const csv = earningsCsv([row]).split("\n");
    expect(csv).toHaveLength(2);
    expect(csv[1]).toContain(`"'=HYPERLINK(""x"")"`);
    expect(payslipHtml(row)).not.toContain("<b>Fin</b>");
  });

  it("sends the optimistic-lock timestamp with edits", async () => {
    await stallNetworkApi.updateArea("a1", { targetStalls: 10, updatedAt: "2026-10-06T10:00:00.000Z" });
    expect(api.patch).toHaveBeenCalledWith(`${BASE}/areas/a1`, { targetStalls: 10, updatedAt: "2026-10-06T10:00:00.000Z" });
  });
});
