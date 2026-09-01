import { api } from "@/lib/apiClient";
import type { ApprovalApplication, WorkerKind } from "@/types/approval";
import type { ApprovalService, ApprovalDecision } from "./approvalService";

function pathForKind(kind: WorkerKind): string {
  return kind === "rider" ? "/api/v1/admin/riders" : "/api/v1/admin/picker/approvals";
}

export const realApprovalService: ApprovalService = {
  async list(kind: WorkerKind): Promise<ApprovalApplication[]> {
    const res = await api.get<{ list?: ApprovalApplication[] } | ApprovalApplication[]>(pathForKind(kind));
    if (Array.isArray(res)) return res;
    return (res as { list?: ApprovalApplication[] }).list ?? [];
  },

  async decide(kind: WorkerKind, id: string, decision: ApprovalDecision, note: string): Promise<ApprovalApplication> {
    if (kind === "rider") {
      // Rider router only has PATCH /:id/status
      return api.patch<ApprovalApplication>(`/api/v1/admin/riders/${id}/status`, { status: decision === "approve" ? "approved" : "rejected", note });
    }
    return api.post<ApprovalApplication>(`/api/v1/admin/picker/approvals/${id}/decision`, { decision, note });
  },

  async assignReviewer(kind: WorkerKind, id: string, reviewer: string): Promise<ApprovalApplication> {
    return api.patch<ApprovalApplication>(`${pathForKind(kind)}/${id}`, { reviewer });
  },
};
