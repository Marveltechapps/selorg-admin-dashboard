import { describe, expect, it } from "vitest";
import { buildProductPublishRequest } from "@/services/catalog/catalogService.real";

describe("buildProductPublishRequest", () => {
  it("publishes by product id and does not look the sku up in the first page", () => {
    expect(buildProductPublishRequest("abc123", true)).toEqual({
      method: "PUT",
      path: "/api/v1/admin/products/abc123",
      body: { status: "active" },
    });
    expect(buildProductPublishRequest("abc123", false).body).toEqual({ status: "draft" });
  });
});
