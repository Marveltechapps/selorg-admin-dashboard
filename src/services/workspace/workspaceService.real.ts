import { api } from "@/lib/apiClient";
import type { WorkspaceConfig } from "@/types/common";
import type { ModuleId } from "@/constants/nav";
import type { WorkspaceService } from "./workspaceService";
export const realWorkspaceService: WorkspaceService = {
  async getConfig(moduleId: ModuleId): Promise<WorkspaceConfig | null> {
    try {
      const remote = await api.get<WorkspaceConfig | { value?: WorkspaceConfig } | null>(
        `/api/v1/admin/platform-config/workspace.${moduleId}`,
      );
      if (!remote) return null;
      if (typeof remote === "object" && remote !== null && "value" in remote && remote.value) {
        return remote.value;
      }
      return remote as WorkspaceConfig;
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (/not found/i.test(message)) return null;
      throw err;
    }
  },
};
