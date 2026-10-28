import { describe, expect, it } from "vitest";
import { pageInfoFromBody, shouldFetchNextPage } from "@/lib/pageInfo";

describe("pageInfoFromBody", () => {
  it("reads admin order meta and keeps paging past the old 10-page stop", () => {
    const info = pageInfoFromBody({ success: true, data: [], meta: { total: 2500, page: 10, limit: 100 } });
    expect(info.totalPages).toBe(25);
    expect(shouldFetchNextPage(10, 100, info)).toBe(true);
    expect(shouldFetchNextPage(25, 100, { ...info, page: 25, hasNextPage: false })).toBe(false);
  });

  it("reads a paginated customer directory", () => {
    const info = pageInfoFromBody({
      data: [{ id: "1" }],
      pagination: { total: 450, page: 1, limit: 100, pages: 5, hasNextPage: true },
    });
    expect(info.total).toBe(450);
    expect(info.totalPages).toBe(5);
    expect(shouldFetchNextPage(1, 100, info)).toBe(true);
  });
});
