import { useCallback } from "react";
import { useSessionStore } from "@/store/sessionStore";
import { hasPermission, moduleVisible } from "@/constants/permissions";
import type { PermissionAction } from "@/types/auth";
import type { ModuleId } from "@/constants/nav";

/**
 * Hides or disables actions the signed-in user has no grant for. The grants are the ones the API
 * enforces, so a hidden button is one the server would refuse with 403.
 */
export function usePermission() {
  const role = useSessionStore((s) => s.role);
  const scope = useSessionStore((s) => s.scope);
  const permissions = useSessionStore((s) => s.permissions);

  const can = useCallback(
    (moduleId: ModuleId, action: PermissionAction) => {
      if (!moduleVisible(permissions, scope, moduleId)) return false;
      return hasPermission(permissions, moduleId, action);
    },
    [permissions, scope]
  );

  return { role, scope, permissions, can };
}
