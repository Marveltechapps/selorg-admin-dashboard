import { realApprovalService } from "@/services/approvals/approvalService.real";
import type { ApprovalService } from "@/services/approvals/approvalService";

export const approvalService: ApprovalService = realApprovalService;
