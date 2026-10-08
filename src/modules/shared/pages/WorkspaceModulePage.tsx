import { useLocation } from "react-router-dom";
import { Download } from "lucide-react";
import { MODULE_BREADCRUMBS, type ModuleId } from "@/constants/nav";
import { useWorkspaceConfig } from "@/modules/shared/hooks/useWorkspaceConfig";
import { Workspace } from "@/components/workspace/Workspace";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";

/**
 * Serves every route whose approved-design layout is the shared list-view template (see
 * workspaceData.ts) — one component, one config per module, real per-module data and actions.
 */
export function WorkspaceModulePage() {
  const location = useLocation();
  const moduleId = location.pathname.slice(1).split("/")[0] as ModuleId;
  const breadcrumb = MODULE_BREADCRUMBS[moduleId];
  const pushToast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();

  const { data: config, isLoading, isError, refetch } = useWorkspaceConfig(moduleId);

  if (isLoading) return <CardSkeleton />;
  if (isError) {
    return <ErrorState message={`Couldn't load ${breadcrumb?.[1] ?? moduleId}.`} onRetry={() => refetch()} />;
  }
  if (!config) {
    return <EmptyState title="No data configured for this module yet" />;
  }

  return (
    <Workspace
      config={config}
      moduleId={moduleId}
      searchPlaceholder={`Search ${(breadcrumb?.[1] ?? "records").toLowerCase()}…`}
      toolbar={
        moduleId === "inbound-asn" || !can(moduleId, "export") ? undefined : (
          <Button
            size="sm"
            onClick={() => pushToast("Export is not connected for this module.", "error")}
          >
            <Download size={13} /> Export
          </Button>
        )
      }
    />
  );
}
