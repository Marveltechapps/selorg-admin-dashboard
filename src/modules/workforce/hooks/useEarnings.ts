import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { earningsService } from "@/services/workforce";
import type { WorkerKind } from "@/types/workforce";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

const key = (kind: WorkerKind) => ["workforce-earnings", kind];

export function useEarnings(kind: WorkerKind) {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: key(kind),
    queryFn: () => earningsService.list(kind),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

function useEarningMutation(kind: WorkerKind) {
  const queryClient = useQueryClient();
  return {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key(kind) });
      queryClient.invalidateQueries({ queryKey: ["workforce-payroll", kind] });
    },
  };
}

export function useApproveEarning(kind: WorkerKind) {
  const refresh = useEarningMutation(kind);
  return useMutation({
    mutationFn: (id: string) => earningsService.approve(kind, id),
    ...refresh,
  });
}

export function useRejectEarning(kind: WorkerKind) {
  const refresh = useEarningMutation(kind);
  return useMutation({
    mutationFn: (input: { id: string; reason: string }) => earningsService.reject(kind, input.id, input.reason),
    ...refresh,
  });
}

export function useRecordWithdrawalTransfer(kind: WorkerKind) {
  const refresh = useEarningMutation(kind);
  return useMutation({
    mutationFn: (input: { id: string; paymentReference: string }) => earningsService.recordTransfer(kind, input.id, input.paymentReference),
    ...refresh,
  });
}
