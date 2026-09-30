import { describe, expect, it } from "vitest";
import { NAV_GROUPS } from "@/constants/nav";
import { moduleVisible, showNavItem } from "@/constants/permissions";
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

describe("moduleVisible — location class gating", () => {
  it("shows warehouse modules to a Warehouse Manager", () => {
    expect(moduleVisible("Warehouse Manager", warehouseScope, "wh-inv")).toBe(true);
    expect(moduleVisible("Warehouse Manager", warehouseScope, "inbound")).toBe(true);
  });

  it("hides dark store modules from a Warehouse Manager", () => {
    // The Dark Stores nav group lists Warehouse Manager among its roles, so role alone was not
    // enough to keep these hidden.
    expect(moduleVisible("Warehouse Manager", warehouseScope, "stores")).toBe(false);
    expect(moduleVisible("Warehouse Manager", warehouseScope, "store-inv")).toBe(false);
    expect(moduleVisible("Warehouse Manager", warehouseScope, "ds-orders")).toBe(false);
  });

  it("hides warehouse modules from a Dark Store Manager", () => {
    expect(moduleVisible("Dark Store Manager", storeScope, "wh-inv")).toBe(false);
    expect(moduleVisible("Dark Store Manager", storeScope, "inbound")).toBe(false);
  });

  it("shows dark store modules to a Dark Store Manager", () => {
    expect(moduleVisible("Dark Store Manager", storeScope, "stores")).toBe(true);
    expect(moduleVisible("Dark Store Manager", storeScope, "store-inv")).toBe(true);
  });

  it("leaves non-location modules governed by role alone", () => {
    expect(moduleVisible("Dark Store Manager", storeScope, "orders")).toBe(true);
    expect(moduleVisible("Dark Store Manager", storeScope, "catalog")).toBe(false);
  });

  it("shows a Dark Store Manager the pickers and riders for their store", () => {
    const myStore = NAV_GROUPS.find((group) => group.label === "My store")!;
    const workforce = NAV_GROUPS.find((group) => group.label === "Workforce")!;
    expect(moduleVisible("Dark Store Manager", storeScope, "picker-dir")).toBe(true);
    expect(moduleVisible("Dark Store Manager", storeScope, "rider-dir")).toBe(true);
    expect(moduleVisible("Warehouse Manager", warehouseScope, "picker-dir")).toBe(false);
    expect(showNavItem("Dark Store Manager", storeScope, myStore, "picker-dir")).toBe(true);
    expect(showNavItem("Dark Store Manager", storeScope, workforce, "picker-dir")).toBe(false);
    expect(showNavItem("Super Admin", null, myStore, "picker-dir")).toBe(false);
    expect(showNavItem("Super Admin", null, workforce, "picker-dir")).toBe(true);
  });

  it("shows both classes to a global scope", () => {
    expect(moduleVisible("Operations Admin", globalScope, "wh-inv")).toBe(true);
    expect(moduleVisible("Operations Admin", globalScope, "stores")).toBe(true);
  });

  it("shows everything to Super Admin even before a scope has loaded", () => {
    expect(moduleVisible("Super Admin", null, "wh-inv")).toBe(true);
    expect(moduleVisible("Super Admin", null, "stores")).toBe(true);
  });

  it("hides location modules when no scope has loaded for a non-super-admin", () => {
    expect(moduleVisible("Warehouse Manager", null, "wh-inv")).toBe(false);
  });

  it("keeps a stall manager on their own stall screens", () => {
    expect(moduleVisible("Stall Manager", storeScope, "stall-home")).toBe(true);
    expect(moduleVisible("Stall Manager", storeScope, "stall-my-records")).toBe(true);
    expect(moduleVisible("Stall Manager", storeScope, "dashboard")).toBe(false);
    expect(moduleVisible("Stall Manager", storeScope, "stall-records")).toBe(false);
    expect(moduleVisible("Super Admin", globalScope, "stall-managers")).toBe(true);
    expect(moduleVisible("Operations Admin", globalScope, "stall-records")).toBe(true);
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
