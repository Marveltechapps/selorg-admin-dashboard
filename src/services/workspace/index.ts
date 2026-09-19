import { realWorkspaceService } from "@/services/workspace/workspaceService.real";
import type { WorkspaceService } from "@/services/workspace/workspaceService";

export const workspaceService: WorkspaceService = realWorkspaceService;
