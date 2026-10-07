import { describe, expect, it } from "vitest";
import fixture from "@/test/fixtures/rbac-roles.json";
import { moduleVisible } from "@/constants/permissions";
import { mapRole, scopeLabel } from "@/services/auth/authService.real";
import type { AdminScope } from "@/types/auth";

const warehouseScope: AdminScope = {
  mode: "location",
  types: ["warehouse"],
  warehouseKeys: ["chennai-hub"],
  storeIds: [],
  primary: { type: "warehouse", key: "chennai-hub" },
};

const storeScope: AdminScope = {
  mode: "location",
  types: ["darkstore"],
  warehouseKeys: [],
  storeIds: ["DS-Adyar-01"],
  primary: { type: "darkstore", key: "DS-Adyar-01" },
};

const globalScope: AdminScope = {
  mode: "global",
  types: ["warehouse", "darkstore"],
  warehouseKeys: [],
  storeIds: [],
  primary: null,
};

const OPS = fixture.roles.operations_admin.permissions;
const SUPER = fixture.roles.super_admin.permissions;
/** A role edit that grants both location classes must still not cross the account's scope. */
const BOTH_CLASSES = ["wh-inv.view", "inbound.view", "stores.view", "store-inv.view", "ds-orders.view", "orders.view"];

describe("moduleVisible — location class gating", () => {
  it("shows warehouse modules to a warehouse-scoped account", () => {
    expect(moduleVisible(BOTH_CLASSES, warehouseScope, "wh-inv")).toBe(true);
    expect(moduleVisible(BOTH_CLASSES, warehouseScope, "inbound")).toBe(true);
  });

  it("hides dark store modules from a warehouse-scoped account even when granted", () => {
    expect(moduleVisible(BOTH_CLASSES, warehouseScope, "stores")).toBe(false);
    expect(moduleVisible(BOTH_CLASSES, warehouseScope, "store-inv")).toBe(false);
    expect(moduleVisible(BOTH_CLASSES, warehouseScope, "ds-orders")).toBe(false);
  });

  it("hides warehouse modules from a store-scoped account even when granted", () => {
    expect(moduleVisible(BOTH_CLASSES, storeScope, "wh-inv")).toBe(false);
    expect(moduleVisible(BOTH_CLASSES, storeScope, "inbound")).toBe(false);
    expect(moduleVisible(BOTH_CLASSES, storeScope, "store-inv")).toBe(true);
  });

  it("leaves non-location modules governed by grants alone", () => {
    expect(moduleVisible(BOTH_CLASSES, storeScope, "orders")).toBe(true);
    expect(moduleVisible(BOTH_CLASSES, storeScope, "catalog")).toBe(false);
  });

  it("shows both classes to a global scope", () => {
    expect(moduleVisible(OPS, globalScope, "wh-inv")).toBe(true);
    expect(moduleVisible(OPS, globalScope, "stores")).toBe(true);
  });

  it("shows everything to Super Admin even before a scope has loaded", () => {
    expect(moduleVisible(SUPER, null, "wh-inv")).toBe(true);
    expect(moduleVisible(SUPER, null, "stores")).toBe(true);
  });

  it("hides location modules when no scope has loaded for anyone else", () => {
    expect(moduleVisible(BOTH_CLASSES, null, "wh-inv")).toBe(false);
  });
});

describe("mapRole", () => {
  it("maps the short role names the server actually stores", () => {
    expect(mapRole("warehouse")).toBe("Warehouse Manager");
    expect(mapRole("darkstore")).toBe("Dark Store Manager");
    expect(mapRole("merch")).toBe("Catalog Manager");
    expect(mapRole("finance")).toBe("Finance Admin");
    expect(mapRole("stall_manager")).toBe("Stall Manager");
  });

  it("maps every canonical role key the server returns as roleKey", () => {
    expect(Object.keys(fixture.roles).map(mapRole)).toEqual(Object.values(fixture.roles).map((r) => r.name));
  });

  it("treats a plain admin as Operations Admin, not Super Admin", () => {
    expect(mapRole("admin")).toBe("Operations Admin");
    expect(mapRole("super_admin")).toBe("Super Admin");
  });

  it("tolerates spacing and casing variations", () => {
    expect(mapRole("Dark Store Manager")).toBe("Dark Store Manager");
    expect(mapRole("warehouse-manager")).toBe("Warehouse Manager");
  });

  it("throws on an unknown role instead of defaulting to Super Admin", () => {
    expect(() => mapRole("nonsense")).toThrow(/not recognised/);
    expect(() => mapRole("")).toThrow(/not recognised/);
  });
});

describe("moduleVisible — network-wide pages", () => {
  const restrictedOps: AdminScope = {
    mode: "location",
    types: ["warehouse", "darkstore"],
    warehouseKeys: ["WH-01"],
    storeIds: ["DS-01"],
    primary: { type: "darkstore", key: "DS-01" },
  };

  it("hides customer, support, finance and bulk-order pages from a restricted Operations Admin", () => {
    for (const id of ["customers", "support", "payments", "bulk-orders"] as const) {
      if (moduleVisible(OPS, globalScope, id)) expect(moduleVisible(OPS, restrictedOps, id)).toBe(false);
    }
  });

  it("keeps location pages for the restricted account", () => {
    expect(moduleVisible(OPS, restrictedOps, "orders")).toBe(moduleVisible(OPS, globalScope, "orders"));
  });

  it("leaves an unrestricted Operations Admin and Super Admin unchanged", () => {
    expect(moduleVisible(OPS, globalScope, "customers")).toBe(true);
    expect(moduleVisible(SUPER, restrictedOps, "customers")).toBe(true);
  });
});

describe("scopeLabel", () => {
  it("describes a global scope", () => {
    expect(scopeLabel(globalScope, [])).toBe("All locations");
  });

  it("names a single location", () => {
    expect(
      scopeLabel(storeScope, [{ key: "DS-Adyar-01", code: "DS-Adyar-01", name: "Adyar", type: "darkstore" }])
    ).toBe("Adyar");
  });

  it("counts multiple locations", () => {
    expect(
      scopeLabel(warehouseScope, [
        { key: "a", code: "A", name: "A", type: "warehouse" },
        { key: "b", code: "B", name: "B", type: "warehouse" },
      ])
    ).toBe("2 locations");
  });

  it("flags an unassigned account", () => {
    expect(scopeLabel(storeScope, [])).toBe("No location assigned");
  });
});
