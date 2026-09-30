import type { ModuleId } from "@/constants/nav";
import { PERM_COLS, PERM_MODULES } from "@/constants/permissionMatrix";
import type { PermissionAction, Role } from "@/types/auth";

/**
 * Each Roles & Permissions row controls the dashboard modules under it.
 * A saved grid replaces the static role grants for those modules: View shows or hides the
 * screen, and the other columns enable the matching action. Manage is the refund right.
 */
const ROW_MODULES: Record<(typeof PERM_MODULES)[number], ModuleId[]> = {
  Orders: ["orders", "order-detail", "ds-orders", "stall-orders", "bulk-orders"],
  Picking: ["picking", "picker-approvals", "picker-earn"],
  "Bags & racks": ["bags", "racks"],
  Warehouse: [
    "wh",
    "wh-inv",
    "inbound",
    "inbound-asn",
    "putaway",
    "wh-approvals",
    "wh-audit",
    "wh-users",
    "wh-create",
    "wh-products",
    "vendors",
    "wh-transfer",
  ],
  Inventory: ["store-inv", "barcodes"],
  Transfers: ["transfers", "wh-transfer-approve", "ds-request", "ds-receive"],
  "Dark stores": ["ds-overview", "ds-users", "ds-products", "ds-audit", "stores"],
  Catalog: [
    "catalog",
    "categories",
    "promotions",
    "cms",
    "cms-home",
    "cms-media",
    "cms-cal",
    "mastersheet",
    "stall-overview",
    "stall-areas",
    "stalls",
    "stall-conv",
    "stall-ads",
    "stall-samples",
  ],
  Riders: [
    "riders",
    "deliveries",
    "bd-overview",
    "bd-queue",
    "bd-batches",
    "bulk-dispatch",
    "bd-stops",
    "bd-route",
    "bd-track",
    "bulk-track",
    "bd-ops",
    "bd-exceptions",
    "vehicles",
    "zones",
    "rider-approvals",
    "shifts",
    "roster",
    "rider-support",
  ],
  Payments: ["payments", "rider-earn", "earn-rules", "payouts", "stall-staff", "stall-incentives", "stall-earnings"],
  Customers: ["customers", "support", "returns", "picker-support"],
  "Users & roles": ["users", "roles", "stall-managers"],
  Reports: ["reports", "rpt-overall", "rpt-sales", "rpt-ops", "rpt-people", "rpt-customer"],
  Settings: ["settings", "integrations", "notifications", "audit", "exceptions", "scanner"],
};

const ACTION_COL: Record<PermissionAction, number> = {
  view: 0,
  create: 1,
  edit: 2,
  delete: 3,
  approve: 4,
  export: 5,
  assign: 6,
  refund: 7,
};

const MODULE_ROWS = new Map<ModuleId, number[]>();
PERM_MODULES.forEach((name, index) => {
  for (const moduleId of ROW_MODULES[name]) {
    const rows = MODULE_ROWS.get(moduleId) ?? [];
    rows.push(index);
    MODULE_ROWS.set(moduleId, rows);
  }
});

export type AccessMatrices = Partial<Record<Role, string[]>>;

export function isAccessMatrix(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length === PERM_MODULES.length &&
    value.every((row) => typeof row === "string" && row.length === PERM_COLS.length && /^[01]+$/.test(row))
  );
}

/** True/false when this module is covered by the grid. Null when the grid does not speak for it. */
export function matrixGrant(grid: string[], moduleId: ModuleId, action: PermissionAction): boolean | null {
  const rows = MODULE_ROWS.get(moduleId);
  if (!rows?.length) return null;
  const col = ACTION_COL[action];
  return rows.some((row) => grid[row]?.[col] === "1");
}
