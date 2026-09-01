import { api } from "@/lib/apiClient";
import type { WorkspaceConfig } from "@/types/common";
import type { ModuleId } from "@/constants/nav";
import type { WorkspaceService } from "./workspaceService";

export const realWorkspaceService: WorkspaceService = {
  async getConfig(moduleId: ModuleId): Promise<WorkspaceConfig | null> {
    return api.get<WorkspaceConfig | null>(`/api/v1/admin/platform-config/workspace.${moduleId}`).catch(() => null);
  },
};
