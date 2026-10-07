import type { AdminScope, LocationType, PermissionAction } from "@/types/auth";
import type { ModuleId, NavGroup } from "@/constants/nav";
import { NAV_GROUPS } from "@/constants/nav";

/**
 * Dashboard access is decided by the grants the server returns from `/api/v1/admin/auth/me`
 * (`<module>.<action>`, `<module>.*`, or `*`). Those grants live on the role in the database
 * and are the same ones the API enforces, so the sidebar, route guards and action buttons can
 * never disagree with the backend. There are no per-role rules in the client.
 */

/** Pages that are not grantable modules themselves inherit from the page they're reached from. */
const SUB_MODULE_PARENT: Partial<Record<ModuleId, ModuleId>> = {
  "order-detail": "orders",
  "scan-history": "scanner",
  payouts: "rider-earn",
};

/** Every signed-in user manages their own account. */
const ALWAYS_VISIBLE_MODULES: ModuleId[] = ["account"];

/** Same semantics as `hasGrant` in selorg-service `src/config/rbac.ts`. */
export function hasGrant(permissions: readonly string[] | undefined, moduleId: string, action: PermissionAction): boolean {
  if (!permissions || permissions.length === 0) return false;
  for (const p of permissions) {
    if (p === "*" || p === `${moduleId}.*` || p === `${moduleId}.${action}` || p === `${moduleId}.manage`) return true;
  }
  if (action === "view") return permissions.some((p) => p.startsWith(`${moduleId}.`));
  return false;
}

export function hasPermission(permissions: readonly string[] | undefined, moduleId: ModuleId, action: PermissionAction): boolean {
  if (ALWAYS_VISIBLE_MODULES.includes(moduleId)) return action === "view" || action === "edit";
  return hasGrant(permissions, SUB_MODULE_PARENT[moduleId] ?? moduleId, action);
}

/** The location class a module's data belongs to, if it is location-specific. */
function moduleLocationType(moduleId: ModuleId): LocationType | undefined {
  const group = NAV_GROUPS.find((g) => g.locationType && g.items.some((i) => i.id === moduleId));
  if (group) return group.locationType;
  const parent = SUB_MODULE_PARENT[moduleId];
  return parent ? moduleLocationType(parent) : undefined;
}

/**
 * Pages whose data has no location link (customers, support queues, finance, payroll, bulk
 * orders). The API marks these `networkWide` and refuses them to a location-restricted account,
 * so they are hidden from it here too. Mirrors `networkWide` in selorg-service `rbac-routes.ts`.
 */
const NETWORK_WIDE_MODULES: ReadonlySet<ModuleId> = new Set<ModuleId>([
  "customers",
  "support",
  "rider-support",
  "picker-support",
  "returns",
  "payments",
  "rider-earn",
  "picker-earn",
  "payouts",
  "bulk-orders",
]);

function isOwnWorkspace(moduleId: ModuleId): boolean {
  return NAV_GROUPS.some((g) => g.ownWorkspace && g.items.some((i) => i.id === moduleId));
}

/**
 * Granted *and* inside the user's location class. A location-scoped account never sees the
 * other class's pages even if a role edit grants them; the API refuses that data anyway.
 */
export function moduleVisible(
  permissions: readonly string[] | undefined,
  scope: AdminScope | null | undefined,
  moduleId: ModuleId,
): boolean {
  if (!hasPermission(permissions, moduleId, "view")) return false;
  if (isOwnWorkspace(moduleId) && !hasGrant(permissions?.filter((p) => p !== "*"), moduleId, "view")) return false;
  if (scope?.mode === "location" && NETWORK_WIDE_MODULES.has(moduleId) && !permissions?.includes("*")) return false;
  const needed = moduleLocationType(moduleId);
  if (!needed || permissions?.includes("*")) return true;
  if (!scope) return false;
  if (scope.mode === "global") return true;
  return scope.types.includes(needed);
}

function groupApplies(group: NavGroup, scope: AdminScope | null | undefined): boolean {
  if (!group.scopedTo) return true;
  return scope?.mode === "location" && scope.types.includes(group.scopedTo);
}

/**
 * Sidebar groups for this user: only permitted items, no empty groups, and each page listed
 * once (the first group that carries it wins, so "My store" takes a store manager's pickers).
 */
export function visibleNavGroups(permissions: readonly string[] | undefined, scope: AdminScope | null | undefined): NavGroup[] {
  const seen = new Set<ModuleId>();
  const out: NavGroup[] = [];
  for (const group of NAV_GROUPS) {
    if (!groupApplies(group, scope)) continue;
    const items = group.items.filter((item) => {
      if (seen.has(item.id) || !moduleVisible(permissions, scope, item.id)) return false;
      seen.add(item.id);
      return true;
    });
    if (items.length > 0) out.push({ ...group, items });
  }
  return out;
}

/** Landing page after sign-in or at `/`: the first page the user may open. */
export function homePath(permissions: readonly string[] | undefined, scope: AdminScope | null | undefined): string {
  const first = visibleNavGroups(permissions, scope)[0]?.items[0];
  return first ? `/${first.id}` : "/account";
}
