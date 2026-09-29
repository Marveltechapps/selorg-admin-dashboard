import { realOpsService } from "./opsService.real";

export const opsService = realOpsService;
export type { ApplyActionInput, SaveRecordInput, OpsService } from "./opsService";
