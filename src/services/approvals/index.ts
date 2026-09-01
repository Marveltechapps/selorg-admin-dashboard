import { mockApprovalService } from "@/services/approvals/approvalService.mock";
import { realApprovalService } from "@/services/approvals/approvalService.real";
import type { ApprovalService } from "@/services/approvals/approvalService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const approvalService: ApprovalService = USE_MOCKS ? mockApprovalService : realApprovalService;
