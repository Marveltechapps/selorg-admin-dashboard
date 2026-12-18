import { beforeEach, describe, expect, it, vi } from "vitest";
import { pageInfoFromBody, shouldFetchNextPage } from "@/lib/pageInfo";

const getPaged = vi.fn();

vi.mock("@/lib/apiClient", () => ({
  api: {
    getPaged: (...args: unknown[]) => getPaged(...args),
  },
}));

import { realOrderService } from "@/services/orders/orderService.real";

function pagePayload(page: number, total = 250, limit = 100) {
  const start = (page - 1) * limit;
  const count = Math.max(0, Math.min(limit, total - start));
  const orders = Array.from({ length: count }, (_, i) => ({
    _id: `ord-${start + i + 1}`,
    orderNumber: `SO-${start + i + 1}`,
    status: "confirmed",
    totalBill: 100,
    createdAt: "2026-01-01T00:00:00.000Z",
  }));
  const pagination = pageInfoFromBody({
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page * limit < total },
  });
  // Nested pagination on data (top-level getPaged meta intentionally empty / wrong).
  return {
    data: { orders, pagination },
    pagination: pageInfoFromBody({}),
  };
}

describe("realOrderService.list pagination contract", () => {
  beforeEach(() => {
    getPaged.mockReset();
  });

  it("returns all 250 orders when pagination lives on data.pagination", async () => {
    getPaged
      .mockResolvedValueOnce(pagePayload(1))
      .mockResolvedValueOnce(pagePayload(2))
      .mockResolvedValueOnce(pagePayload(3));

    const orders = await realOrderService.list();
    expect(orders).toHaveLength(250);
    expect(getPaged).toHaveBeenCalledTimes(3);
    expect(shouldFetchNextPage(1, 100, pageInfoFromBody({ pagination: { total: 250, page: 1, limit: 100 } }))).toBe(true);
  });

  it("returns all 250 orders for list(date) with the same nested pagination", async () => {
    getPaged
      .mockResolvedValueOnce(pagePayload(1))
      .mockResolvedValueOnce(pagePayload(2))
      .mockResolvedValueOnce(pagePayload(3));

    const orders = await realOrderService.list("2026-01-15");
    expect(orders).toHaveLength(250);
    expect(getPaged).toHaveBeenCalledWith(
      "/api/v1/admin/orders",
      expect.objectContaining({ date: "2026-01-15", limit: 100, page: 1 }),
    );
  });
});
