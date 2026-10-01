import { describe, expect, it } from "vitest";
import { expandGrants, sameGrants, toggleGrant } from "@/modules/roles/grants";
import type { RbacModule } from "@/services/roles";

const catalog: RbacModule = { id: "catalog", label: "Catalog", group: "Catalog", actions: ["view", "create", "edit", "delete", "publish"] };
const orders: RbacModule = { id: "orders", label: "Orders", group: "Orders", actions: ["view", "refund"] };

describe("role grid grants", () => {
  it("expands wildcards into the module's applicable actions only", () => {
    expect([...expandGrants(["catalog.*"], [catalog, orders])].sort()).toEqual(
      ["catalog.create", "catalog.delete", "catalog.edit", "catalog.publish", "catalog.view"]
    );
    expect(expandGrants(["*"], [catalog, orders]).size).toBe(7);
  });

  it("shows view as granted when only another action is", () => {
    expect(expandGrants(["orders.refund"], [orders]).has("orders.view")).toBe(true);
  });

  it("ticks view when granting an action, and clears the module when removing view", () => {
    const withRefund = toggleGrant(new Set(), orders, "refund");
    expect([...withRefund].sort()).toEqual(["orders.refund", "orders.view"]);
    expect(toggleGrant(withRefund, orders, "view").size).toBe(0);
    expect([...toggleGrant(withRefund, orders, "refund")]).toEqual(["orders.view"]);
  });

  it("compares grant sets regardless of order", () => {
    expect(sameGrants(new Set(["a", "b"]), new Set(["b", "a"]))).toBe(true);
    expect(sameGrants(new Set(["a"]), new Set(["a", "b"]))).toBe(false);
  });
});
