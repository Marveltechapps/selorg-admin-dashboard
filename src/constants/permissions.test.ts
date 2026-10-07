import { describe, expect, it } from "vitest";
import fixture from "@/test/fixtures/rbac-roles.json";
import { NAV_GROUPS, type ModuleId } from "@/constants/nav";
import { hasGrant, hasPermission, homePath, moduleVisible, visibleNavGroups } from "@/constants/permissions";
import type { AdminScope } from "@/types/auth";

type RoleKey = keyof typeof fixture.roles;
const grants = (key: RoleKey): string[] => fixture.roles[key].permissions;

const globalScope: AdminScope = { mode: "global", types: ["warehouse", "darkstore"], warehouseKeys: [], storeIds: [], primary: null };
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

const SCOPE_FOR: Record<RoleKey, AdminScope> = {
  super_admin: globalScope,
  operations_admin: globalScope,
  warehouse_manager: warehouseScope,
  dark_store_manager: storeScope,
  rider_manager: globalScope,
  customer_support: globalScope,
  finance_admin: globalScope,
  catalog_manager: globalScope,
  stall_manager: globalScope,
};

const navIds = (key: RoleKey) => visibleNavGroups(grants(key), SCOPE_FOR[key]).flatMap((g) => g.items.map((i) => i.id));
const allNavIds = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.id));

describe("hasGrant — same semantics as the API", () => {
  it("honours wildcard, module wildcard, exact and manage grants", () => {
    expect(hasGrant(["*"], "settings", "delete")).toBe(true);
    expect(hasGrant(["catalog.*"], "catalog", "publish")).toBe(true);
    expect(hasGrant(["catalog.manage"], "catalog", "delete")).toBe(true);
    expect(hasGrant(["catalog.edit"], "catalog", "edit")).toBe(true);
    expect(hasGrant(["catalog.edit"], "catalog", "delete")).toBe(false);
  });

  it("treats any grant on a module as view, but nothing on other modules", () => {
    expect(hasGrant(["orders.refund"], "orders", "view")).toBe(true);
    expect(hasGrant(["orders.refund"], "order", "view")).toBe(false);
    expect(hasGrant(["catalog.*"], "categories", "view")).toBe(false);
  });

  it("denies everything with no grants", () => {
    expect(hasGrant([], "dashboard", "view")).toBe(false);
    expect(hasGrant(undefined, "dashboard", "view")).toBe(false);
  });
});

describe("hasPermission", () => {
  it("routes sub-pages to their parent module", () => {
    expect(hasPermission(["orders.view"], "order-detail", "view")).toBe(true);
    expect(hasPermission(["scanner.view"], "scan-history", "view")).toBe(true);
    expect(hasPermission(["rider-earn.approve"], "payouts", "approve")).toBe(true);
    expect(hasPermission(["catalog.view"], "order-detail", "view")).toBe(false);
  });

  it("always lets a user manage their own account", () => {
    expect(hasPermission([], "account", "view")).toBe(true);
    expect(hasPermission([], "account", "edit")).toBe(true);
    expect(hasPermission([], "account", "delete")).toBe(false);
  });
});

describe("role grants (from selorg-service defaults)", () => {
  it("covers exactly the nine roles", () => {
    expect(Object.keys(fixture.roles)).toHaveLength(9);
  });

  it("only lists sidebar pages the API knows as modules", () => {
    const known = new Set(fixture.modules);
    for (const id of allNavIds) {
      if (id === "account") continue;
      expect(known.has(id), `${id} is not an RBAC module`).toBe(true);
    }
  });

  it("gives Super Admin every page except other users' own workspaces", () => {
    const ownWorkspaceIds = NAV_GROUPS.filter((g) => g.ownWorkspace).flatMap((g) => g.items.map((i) => i.id));
    expect(new Set(navIds("super_admin"))).toEqual(new Set(allNavIds.filter((id) => !ownWorkspaceIds.includes(id))));
    expect(visibleNavGroups(grants("super_admin"), globalScope).some((g) => g.label === "My store")).toBe(false);
    expect(moduleVisible(grants("super_admin"), globalScope, "stall-home")).toBe(false);
    expect(hasPermission(grants("super_admin"), "roles", "edit")).toBe(true);
    expect(hasPermission(grants("super_admin"), "settings", "delete")).toBe(true);
  });

  it("keeps Operations Admin out of finance, catalog and system pages", () => {
    const ids = navIds("operations_admin");
    for (const id of ["payments", "rider-earn", "picker-earn", "earn-rules", "catalog", "users", "roles"] as ModuleId[]) {
      expect(ids).not.toContain(id);
    }
    expect(ids).toContain("orders");
    expect(ids).toContain("dashboard");
    expect(hasPermission(grants("operations_admin"), "orders", "refund")).toBe(false);
  });

  it("keeps Warehouse Manager on warehouse pages", () => {
    const ids = navIds("warehouse_manager");
    expect(ids).toContain("wh-inv");
    expect(ids).toContain("transfers");
    expect(ids).not.toContain("store-inv");
    expect(ids).not.toContain("orders");
    expect(ids).not.toContain("catalog");
    expect(visibleNavGroups(grants("warehouse_manager"), warehouseScope).map((g) => g.label)).toEqual(["Warehouse Management"]);
    expect(homePath(grants("warehouse_manager"), warehouseScope)).toBe("/wh-create");
    for (const id of ["dashboard", "scanner", "barcodes", "notifications", "rpt-ops"] as ModuleId[]) {
      expect(moduleVisible(grants("warehouse_manager"), warehouseScope, id)).toBe(false);
    }
  });

  it("gives Dark Store Manager store pages and its own pickers and riders", () => {
    const groups = visibleNavGroups(grants("dark_store_manager"), storeScope);
    expect(groups[0]?.label).not.toBe("My store");
    const myStore = groups.find((g) => g.label === "My store");
    expect(myStore?.items.map((i) => i.id)).toEqual(["picker-dir", "rider-dir"]);
    const ids = navIds("dark_store_manager");
    expect(ids.filter((id) => id === "picker-dir")).toHaveLength(1);
    expect(ids).toContain("store-inv");
    expect(ids).not.toContain("wh-inv");
    expect(hasPermission(grants("dark_store_manager"), "picker-approvals", "approve")).toBe(true);
  });

  it("gives Rider Manager delivery pages but read-only earnings", () => {
    const g = grants("rider_manager");
    expect(navIds("rider_manager")).toContain("riders");
    expect(hasPermission(g, "rider-earn", "view")).toBe(true);
    expect(hasPermission(g, "rider-earn", "approve")).toBe(false);
    expect(navIds("rider_manager")).not.toContain("customers");
  });

  it("keeps Customer Support read-only on orders but able to refund tickets", () => {
    const g = grants("customer_support");
    expect(hasPermission(g, "orders", "view")).toBe(true);
    for (const a of ["create", "edit", "cancel", "refund"] as const) expect(hasPermission(g, "orders", a)).toBe(false);
    expect(hasPermission(g, "support", "refund")).toBe(true);
    expect(navIds("customer_support")).not.toContain("payments");
  });

  it("gives Finance Admin payments and payouts, not catalog or operations", () => {
    const g = grants("finance_admin");
    expect(hasPermission(g, "payments", "refund")).toBe(true);
    expect(hasPermission(g, "payouts", "approve")).toBe(true);
    expect(navIds("finance_admin")).not.toContain("catalog");
    expect(navIds("finance_admin")).not.toContain("picking");
  });

  it("gives Catalog Manager catalog and content, not orders or payments", () => {
    const g = grants("catalog_manager");
    expect(hasPermission(g, "catalog", "publish")).toBe(true);
    expect(navIds("catalog_manager")).not.toContain("orders");
    expect(navIds("catalog_manager")).not.toContain("payments");
  });

  it("limits Stall Manager to its own stall pages", () => {
    expect(navIds("stall_manager")).toEqual(["stall-home", "stall-my-records"]);
    expect(homePath(grants("stall_manager"), globalScope)).toBe("/stall-home");
  });

  it("never renders an empty sidebar group for any role", () => {
    for (const key of Object.keys(fixture.roles) as RoleKey[]) {
      for (const g of visibleNavGroups(grants(key), SCOPE_FOR[key])) expect(g.items.length).toBeGreaterThan(0);
    }
  });

  it("sends every role to a page it can open", () => {
    for (const key of Object.keys(fixture.roles) as RoleKey[]) {
      const path = homePath(grants(key), SCOPE_FOR[key]);
      expect(moduleVisible(grants(key), SCOPE_FOR[key], path.slice(1) as ModuleId)).toBe(true);
    }
  });

  it("lands an account with no grants on its account page instead of a blank screen", () => {
    expect(visibleNavGroups([], storeScope)).toEqual([]);
    expect(homePath([], storeScope)).toBe("/account");
  });
});
