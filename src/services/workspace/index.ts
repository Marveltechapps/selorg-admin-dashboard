import { mockWorkspaceService } from "@/services/workspace/workspaceService.mock";
import { realWorkspaceService } from "@/services/workspace/workspaceService.real";
import type { WorkspaceService } from "@/services/workspace/workspaceService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const workspaceService: WorkspaceService = USE_MOCKS ? mockWorkspaceService : realWorkspaceService;
