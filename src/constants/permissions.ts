import type { AdminScope, LocationType, PermissionAction, Role } from "@/types/auth";
import type { ModuleId, NavGroup } from "@/constants/nav";
import { NAV_GROUPS } from "@/constants/nav";
import { matrixGrant, type AccessMatrices } from "@/constants/accessMatrix";
import { useAccessMatrixStore } from "@/store/accessMatrixStore";

/**
 * Reconstructed from the Roles & Permissions screen in the approved design (8 roles, per-module
 * View/Create/Edit/Delete/Approve/Refund/Assign/Export rights, "Sensitive rights" summary) plus
 * the module ownership implied by each role's job. The design gives qualitative rights per role
 * ("Refund ≤ ₹500", "Approve", "Assign") rather than a literal per-cell matrix, so this is a
 * faithful, documented reconstruction — not invented scope. Super Admin and Operations Admin are
 * global; every other role is scoped to the modules its job actually touches.
 *
 * This is UX-only. The backend remains the authority on every mutating action (request §10/§49).
 */

/** Delivery screens a Rider Manager runs day to day — bulk delivery ops. */
const DELIVERY_OPS: ModuleId[] = [
  "bd-overview",
  "bd-queue",
  "bulk-orders",
  "bd-batches",
  "bulk-dispatch",
  "bd-stops",
  "bd-route",
  "bd-track",
  "bulk-track",
  "bd-ops",
  "bd-exceptions",
  "vehicles",
];

const OWNED_MODULES: Partial<Record<Role, ModuleId[]>> = {
  "Warehouse Manager": ["wh", "wh-inv", "inbound", "putaway", "transfers"],
  "Dark Store Manager": [
    "stores",
    "store-inv",
    "picking",
    "bags",
    "racks",
    "scanner",
    "scan-history",
    "orders",
    "picker-approvals",
    "picker-dir",
    "picker-support",
    "rider-dir",
  ],
  "Rider Manager": [
    "riders",
    "zones",
    "rider-approvals",
    "rider-dir",
    "roster",
    "shifts",
    "rider-support",
    ...DELIVERY_OPS,
  ],
  "Customer Support": ["customers", "support", "returns", "rider-support", "picker-support"],
  "Finance Admin": [
    "payments",
    "returns",
    "rider-earn",
    "picker-earn",
    "payouts",
    "earn-rules",
    "stall-staff",
    "stall-incentives",
    "stall-earnings",
  ],
  "Stall Manager": ["stall-home", "stall-my-records"],
  "Catalog Manager": [
    "catalog",
    "categories",
    "promotions",
    "cms",
    "cms-home",
    "cms-media",
    "cms-cal",
    "stall-areas",
    "stalls",
    "stall-ads",
    "stall-samples",
  ],
};

const APPROVE_MODULES: Partial<Record<Role, ModuleId[]>> = {
  "Warehouse Manager": ["transfers", "inbound", "putaway"],
  "Rider Manager": ["rider-approvals", ...DELIVERY_OPS],
  "Finance Admin": ["stall-incentives", "stall-earnings"],
  "Dark Store Manager": ["picker-approvals"],
  "Catalog Manager": ["catalog", "promotions", "stall-ads", "stall-samples"],
};

const ASSIGN_MODULES: Partial<Record<Role, ModuleId[]>> = {
  "Dark Store Manager": ["orders", "picking", "picker-dir", "roster"],
  "Rider Manager": ["orders", "riders", "roster", ...DELIVERY_OPS],
  "Warehouse Manager": ["transfers"],
};

const REFUND_MODULES: Role[] = ["Finance Admin", "Customer Support"];
const EXPORT_ROLES: Role[] = ["Finance Admin"];
const DELETE_ROLES: Role[] = [];

/** Not a NAV group entry — every signed-in role manages its own account. */
const ALWAYS_VISIBLE_MODULES: ModuleId[] = ["account"];

/** Drill-down / direct-URL routes (request §9) that aren't top-level nav items in their own
 * right — visibility inherits from the module a reviewer would have reached them from. */
const SUB_MODULE_PARENT: Partial<Record<ModuleId, ModuleId>> = {
  "order-detail": "orders",
  "scan-history": "scanner",
  payouts: "rider-earn",
};

/** The location class a module's data belongs to, if it is location-specific. */
function moduleLocationType(moduleId: ModuleId): LocationType | undefined {
  const group = NAV_GROUPS.find((g) => g.items.some((i) => i.id === moduleId));
  if (group) return group.locationType;
  const parent = SUB_MODULE_PARENT[moduleId];
  return parent ? moduleLocationType(parent) : undefined;
}

/**
 * Whether a module is visible given both the role and the server-assigned location scope.
 *
 * Role alone was not enough: the Dark Stores nav group lists Warehouse Manager among its roles,
 * so a warehouse manager saw dark-store modules. The scope's location types settle it.
 */
export function moduleVisible(
  role: Role,
  scope: AdminScope | null | undefined,
  moduleId: ModuleId,
  matrices?: AccessMatrices,
): boolean {
  if (!moduleVisibleToRole(moduleId, role, matrices)) return false;
  const needed = moduleLocationType(moduleId);
  if (!needed) return true;
  // Super Admin keeps sight of everything even before /me has populated a scope.
  if (role === "Super Admin") return true;
  if (!scope) return false;
  if (scope.mode === "global") return true;
  return scope.types.includes(needed);
}

const STALL_MANAGER_MODULES: ModuleId[] = ["stall-home", "stall-my-records", "account"];

function publishedMatrices(matrices?: AccessMatrices): AccessMatrices {
  return matrices ?? useAccessMatrixStore.getState().byRole;
}

/**
 * Sidebar placement. "My store" — that store's pickers and riders — is only for a Dark Store
 * Manager. Workforce keeps the same screens for the roles listed on that group.
 */
export function showNavItem(
  role: Role,
  scope: AdminScope | null | undefined,
  group: NavGroup,
  moduleId: ModuleId,
  matrices?: AccessMatrices,
): boolean {
  if (group.label === "My store") {
    return role === "Dark Store Manager" && moduleVisible(role, scope, moduleId, matrices);
  }
  const listed = group.roles === null || group.roles.includes(role);
  const grid = publishedMatrices(matrices)[role];
  const grantedByMatrix = grid ? matrixGrant(grid, moduleId, "view") === true : false;
  if (!listed && !grantedByMatrix) return false;
  return moduleVisible(role, scope, moduleId, matrices);
}

/** A saved grid wins for modules it covers. Null means "use the static role rules". */
function grantFromMatrix(
  role: Role,
  moduleId: ModuleId,
  action: PermissionAction,
  matrices?: AccessMatrices,
): boolean | null {
  const grid = publishedMatrices(matrices)[role];
  if (!grid) return null;
  const direct = matrixGrant(grid, moduleId, action);
  if (direct !== null) return direct;
  const parent = SUB_MODULE_PARENT[moduleId];
  return parent ? matrixGrant(grid, parent, action) : null;
}

function moduleVisibleToRole(moduleId: ModuleId, role: Role, matrices?: AccessMatrices): boolean {
  const saved = grantFromMatrix(role, moduleId, "view", matrices);
  if (saved !== null) {
    // Super Admin always keeps the screen that publishes access, so a saved grid cannot lock them out.
    if (role === "Super Admin" && (moduleId === "roles" || moduleId === "account")) return true;
    return saved;
  }
  if (role === "Stall Manager") return STALL_MANAGER_MODULES.includes(moduleId);
  if (ALWAYS_VISIBLE_MODULES.includes(moduleId)) return true;
  const groups = NAV_GROUPS.filter((g) => g.items.some((i) => i.id === moduleId));
  if (groups.length === 0) {
    const parent = SUB_MODULE_PARENT[moduleId];
    return parent ? moduleVisibleToRole(parent, role, matrices) : false;
  }
  return groups.some((group) => group.roles === null || group.roles.includes(role));
}

export function hasPermission(
  role: Role,
  moduleId: ModuleId,
  action: PermissionAction,
  matrices?: AccessMatrices,
): boolean {
  const savedView = grantFromMatrix(role, moduleId, "view", matrices);
  if (savedView !== null) {
    if (role === "Super Admin" && moduleId === "roles") return true;
    if (!savedView) return false;
    if (action === "view") return true;
    return grantFromMatrix(role, moduleId, action, matrices) === true;
  }
  if (role === "Super Admin") return true;
  if (!moduleVisibleToRole(moduleId, role, matrices)) return false;

  switch (action) {
    case "view":
      return moduleVisibleToRole(moduleId, role, matrices);
    case "export":
      return role === "Operations Admin" || EXPORT_ROLES.includes(role);
    case "delete":
      return role === "Operations Admin" || DELETE_ROLES.includes(role);
    case "approve":
      return role === "Operations Admin" || (APPROVE_MODULES[role]?.includes(moduleId) ?? false);
    case "refund":
      return REFUND_MODULES.includes(role) && ["payments", "returns", "support"].includes(moduleId);
    case "assign":
      return role === "Operations Admin" || (ASSIGN_MODULES[role]?.includes(moduleId) ?? false);
    case "create":
    case "edit":
      return (
        role === "Operations Admin" ||
        (OWNED_MODULES[role]?.includes(moduleId) ?? false)
      );
    default:
      return false;
  }
}
