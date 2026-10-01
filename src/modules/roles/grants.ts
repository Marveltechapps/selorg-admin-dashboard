import { hasGrant } from "@/constants/permissions";
import type { PermissionAction } from "@/types/auth";
import type { RbacModule } from "@/services/roles";

/** Grants as explicit `<module>.<action>` keys for the modules' applicable actions. */
export function expandGrants(permissions: readonly string[], modules: readonly RbacModule[]): Set<string> {
  const out = new Set<string>();
  for (const m of modules) {
    for (const action of m.actions) {
      if (hasGrant(permissions, m.id, action)) out.add(`${m.id}.${action}`);
    }
  }
  return out;
}

/**
 * Flip one cell. Any action on a module implies `view` on the server, so granting an action
 * also ticks view, and clearing view clears the whole module — the grid never shows a state
 * the API would enforce differently.
 */
export function toggleGrant(grants: ReadonlySet<string>, module: RbacModule, action: PermissionAction): Set<string> {
  const next = new Set(grants);
  const key = `${module.id}.${action}`;
  if (next.has(key)) {
    if (action === "view") {
      for (const a of module.actions) next.delete(`${module.id}.${a}`);
    } else {
      next.delete(key);
    }
  } else {
    next.add(key);
    if (module.actions.includes("view")) next.add(`${module.id}.view`);
  }
  return next;
}

export function sameGrants(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  if (a.size !== b.size) return false;
  for (const k of a) if (!b.has(k)) return false;
  return true;
}
