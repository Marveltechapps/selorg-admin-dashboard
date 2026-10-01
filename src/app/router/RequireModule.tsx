import type { ReactNode } from "react";
import { usePermission } from "@/hooks/usePermission";
import type { ModuleId } from "@/constants/nav";
import { EmptyState } from "@/components/ui/EmptyState";

export function RequireModule({ moduleId, children }: { moduleId: ModuleId; children: ReactNode }) {
  const { can, role } = usePermission();

  // `can` now accounts for the location scope too, so a direct URL into another location class's
  // module is refused here as well as hidden from the sidebar.
  if (!can(moduleId, "view")) {
    return (
      <EmptyState
        title="You don't have access to this module"
        description={`${role ?? "Your role"} doesn't have permission to open this page. Ask a Super Admin to update your role if you believe this is wrong.`}
      />
    );
  }

  return <>{children}</>;
}
