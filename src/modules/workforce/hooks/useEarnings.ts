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

export function useApproveEarning(kind: WorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => earningsService.approve(kind, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key(kind) });
      queryClient.invalidateQueries({ queryKey: ["workforce-payroll", kind] });
    },
  });
}
