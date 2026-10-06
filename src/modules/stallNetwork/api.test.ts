import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() }));
vi.mock("@/lib/apiClient", () => ({ api }));

import { stallNetworkApi } from "@/modules/stallNetwork/api";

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

  it("sends the optimistic-lock timestamp with edits", async () => {
    await stallNetworkApi.updateArea("a1", { targetStalls: 10, updatedAt: "2026-10-06T10:00:00.000Z" });
    expect(api.patch).toHaveBeenCalledWith(`${BASE}/areas/a1`, { targetStalls: 10, updatedAt: "2026-10-06T10:00:00.000Z" });
  });
});
