import type { ApprovalApplication, WorkerKind, PickerVerificationData, ReviewerOption, ActionLogEntry } from "@/types/approval";

export type ApprovalDecision = "Approve" | "Reject" | "Request information" | "Start review";

export interface ApprovalService {
  list(kind: WorkerKind): Promise<ApprovalApplication[]>;
  decide(kind: WorkerKind, id: string, decision: ApprovalDecision, note: string): Promise<ApprovalApplication>;
  assignReviewer(kind: WorkerKind, id: string, reviewer: string): Promise<ApprovalApplication>;
  getVerificationData(kind: WorkerKind, pickerId: string): Promise<PickerVerificationData>;
  reviewDocument(kind: WorkerKind, pickerId: string, docId: string, action: "approve" | "reject", rejectionReason?: string): Promise<void>;
  overrideFaceVerification(kind: WorkerKind, pickerId: string, action: "approve" | "reject"): Promise<void>;
  updateVehicleCheck(kind: WorkerKind, pickerId: string, action: "approve" | "reject"): Promise<void>;
  requestInformation(kind: WorkerKind, pickerId: string, items: string[], message: string): Promise<void>;
  getAvailableReviewers(kind: WorkerKind, pickerId: string): Promise<ReviewerOption[]>;
  getActionLogs(kind: WorkerKind, pickerId: string): Promise<ActionLogEntry[]>;
}
