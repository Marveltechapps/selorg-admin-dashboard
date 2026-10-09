import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approvalService } from "@/services/approvals";
import type { ApprovalDecision } from "@/services/approvals/approvalService";
import type { WorkerKind } from "@/types/approval";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

const key = (kind: WorkerKind) => ["approvals", kind];
const docsKey = (kind: WorkerKind, pickerId: string) => ["approvals-docs", kind, pickerId];

/** Socket pushes refresh instantly; polling is the safety net and tightens while the socket is down. */
function useLiveInterval() {
  return useOpsConnection() ? 15_000 : 8_000;
}

export function useApplications(kind: WorkerKind) {
  const refetchInterval = useLiveInterval();
  return useQuery({
    queryKey: key(kind),
    queryFn: () => approvalService.list(kind),
    staleTime: 0,
    refetchInterval,
  });
}

export function useDecideApplication(kind: WorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, decision, note }: { id: string; decision: ApprovalDecision; note: string }) =>
      approvalService.decide(kind, id, decision, note),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: key(kind) });
      queryClient.invalidateQueries({ queryKey: ["action-logs", kind, vars.id] });
      queryClient.invalidateQueries({ queryKey: ["workforce-directory", kind] });
    },
  });
}

export function useAssignReviewer(kind: WorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reviewer }: { id: string; reviewer: string }) => approvalService.assignReviewer(kind, id, reviewer),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(kind) }),
  });
}

export function usePickerVerification(kind: WorkerKind, pickerId: string | undefined) {
  const refetchInterval = useLiveInterval();
  return useQuery({
    queryKey: docsKey(kind, pickerId ?? ""),
    queryFn: () => approvalService.getVerificationData(kind, pickerId!),
    enabled: !!pickerId,
    staleTime: 0,
    refetchInterval: pickerId ? refetchInterval * 2 : false,
  });
}

export function useReviewDocument(kind: WorkerKind, pickerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ docId, action, rejectionReason }: { docId: string; action: "approve" | "reject"; rejectionReason?: string }) =>
      approvalService.reviewDocument(kind, pickerId!, docId, action, rejectionReason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: docsKey(kind, pickerId ?? "") }),
  });
}

export function useOverrideFaceVerification(kind: WorkerKind, pickerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ action }: { action: "approve" | "reject" }) =>
      approvalService.overrideFaceVerification(kind, pickerId!, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: docsKey(kind, pickerId ?? "") });
      queryClient.invalidateQueries({ queryKey: key(kind) });
    },
  });
}

export function useUpdateVehicleCheck(kind: WorkerKind, pickerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ action }: { action: "approve" | "reject" }) =>
      approvalService.updateVehicleCheck(kind, pickerId!, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: docsKey(kind, pickerId ?? "") });
      queryClient.invalidateQueries({ queryKey: key(kind) });
    },
  });
}

export function useRequestInformation(kind: WorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pickerId, items, message }: { pickerId: string; items: string[]; message: string }) =>
      approvalService.requestInformation(kind, pickerId, items, message),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: key(kind) });
      queryClient.invalidateQueries({ queryKey: ["action-logs", kind, vars.pickerId] });
    },
  });
}

export function useAvailableReviewers(kind: WorkerKind, pickerId: string | undefined) {
  return useQuery({
    queryKey: ["reviewers", kind, pickerId ?? ""],
    queryFn: () => approvalService.getAvailableReviewers(kind, pickerId!),
    enabled: !!pickerId,
  });
}

export function useActionLogs(kind: WorkerKind, pickerId: string | undefined) {
  const refetchInterval = useLiveInterval();
  return useQuery({
    queryKey: ["action-logs", kind, pickerId ?? ""],
    queryFn: () => approvalService.getActionLogs(kind, pickerId!),
    enabled: !!pickerId,
    staleTime: 0,
    refetchInterval: pickerId ? refetchInterval * 2 : false,
  });
}
