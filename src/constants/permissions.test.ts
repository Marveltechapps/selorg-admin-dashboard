import { describe, expect, it } from "vitest";
import { PERM_GRID, PERM_MODULES } from "@/constants/permissionMatrix";
import { hasPermission, moduleVisible } from "@/constants/permissions";
import type { AccessMatrices } from "@/constants/accessMatrix";
import type { AdminScope } from "@/types/auth";

const warehouseScope: AdminScope = {
  mode: "location",
  types: ["warehouse"],
  warehouseKeys: ["wh-01"],
  storeIds: [],
  primary: { type: "warehouse", key: "wh-01" },
};

describe("hasPermission", () => {
  it("grants Super Admin every action on every module", () => {
    expect(hasPermission("Super Admin", "settings", "delete")).toBe(true);
    expect(hasPermission("Super Admin", "earn-rules", "approve")).toBe(true);
  });

  it("lets a role view earning rules without granting Activate (approve)", () => {
    expect(hasPermission("Rider Manager", "earn-rules", "view")).toBe(true);
    expect(hasPermission("Rider Manager", "earn-rules", "approve")).toBe(false);
  });

  it("scopes Warehouse Manager to warehouse/transfer modules only", () => {
    expect(hasPermission("Warehouse Manager", "transfers", "approve")).toBe(true);
    expect(hasPermission("Warehouse Manager", "catalog", "view")).toBe(false);
  });

  it("caps Customer Support refund rights to payments/returns/support", () => {
    expect(hasPermission("Customer Support", "returns", "refund")).toBe(true);
    expect(hasPermission("Customer Support", "settings", "refund")).toBe(false);
  });

  it("resolves sub-route visibility from its parent module", () => {
    expect(hasPermission("Dark Store Manager", "order-detail", "view")).toBe(true);
    expect(hasPermission("Catalog Manager", "order-detail", "view")).toBe(false);
  });

  it("lets every role view its own account page", () => {
    expect(hasPermission("Catalog Manager", "account", "view")).toBe(true);
  });

  it("applies a saved access matrix to navigation and actions", () => {
    const catalog = PERM_MODULES.indexOf("Catalog");
    const roles = PERM_MODULES.indexOf("Users & roles");
    const darkStores = PERM_MODULES.indexOf("Dark stores");
    const grid = PERM_GRID["Warehouse Manager"].slice();
    grid[catalog] = "10100000";
    grid[darkStores] = "11111111";
    const matrices: AccessMatrices = { "Warehouse Manager": grid };
    expect(hasPermission("Warehouse Manager", "catalog", "view", matrices)).toBe(true);
    expect(hasPermission("Warehouse Manager", "catalog", "edit", matrices)).toBe(true);
    expect(hasPermission("Warehouse Manager", "catalog", "create", matrices)).toBe(false);
    expect(moduleVisible("Warehouse Manager", warehouseScope, "catalog", matrices)).toBe(true);
    expect(moduleVisible("Warehouse Manager", warehouseScope, "stores", matrices)).toBe(false);

    const locked = PERM_GRID["Super Admin"].slice();
    locked[roles] = "00000000";
    const superMatrices: AccessMatrices = { "Super Admin": locked };
    expect(hasPermission("Super Admin", "roles", "edit", superMatrices)).toBe(true);
    expect(hasPermission("Super Admin", "users", "view", superMatrices)).toBe(false);
  });
});
