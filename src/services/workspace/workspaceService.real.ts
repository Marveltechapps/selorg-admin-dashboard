import { api } from "@/lib/apiClient";
import type { WorkspaceConfig } from "@/types/common";
import type { ModuleId } from "@/constants/nav";
import type { WorkspaceService } from "./workspaceService";
import { WORKSPACE_CONFIGS } from "./workspaceData";

export const realWorkspaceService: WorkspaceService = {
  async getConfig(moduleId: ModuleId): Promise<WorkspaceConfig | null> {
    const remote = await api
      .get<WorkspaceConfig | null>(`/api/v1/admin/platform-config/workspace.${moduleId}`)
      .catch(() => null);
    return remote ?? WORKSPACE_CONFIGS[moduleId] ?? null;
  },
};
