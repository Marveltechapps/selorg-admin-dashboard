import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { payrollService } from "@/services/workforce/payrollService";
import type { WorkerKind } from "@/types/workforce";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

const key = (kind: WorkerKind, month: string, q?: string) => ["workforce-payroll", kind, month, q ?? ""];

export function usePayroll(kind: WorkerKind, month: string, q?: string) {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: key(kind, month, q),
    queryFn: () => payrollService.list(kind, month, q),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

export function usePayrollAction(kind: WorkerKind) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["workforce-payroll", kind] });
    queryClient.invalidateQueries({ queryKey: ["workforce-earnings", kind] });
  };
  return {
    approve: useMutation({
      mutationFn: (v: { userId: string; month: string }) => payrollService.approve(kind, v.userId, v.month),
      onSuccess: invalidate,
    }),
    credit: useMutation({
      mutationFn: (v: { userId: string; month: string }) => payrollService.credit(kind, v.userId, v.month),
      onSuccess: invalidate,
    }),
    adjust: useMutation({
      mutationFn: (v: { userId: string; month: string; label: string; amount: number }) =>
        payrollService.adjust(kind, v.userId, v.month, v.label, v.amount),
      onSuccess: invalidate,
    }),
  };
}
