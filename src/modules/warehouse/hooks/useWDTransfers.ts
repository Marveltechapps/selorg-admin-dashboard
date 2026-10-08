import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { wdTransferService } from "@/services/warehouse/wdTransferService";

export function useWDTransferLogs(id: string, enabled = false) {
  return useQuery({
    queryKey: ["wd-transfer-logs", "warehouse", id],
    queryFn: () => wdTransferService.fetchLogs(id, "warehouse"),
    enabled: !!id && enabled,
    refetchInterval: enabled ? 15_000 : false,
  });
}

const KEY = ["wd-transfer-requests"];

export function useWDTransferRequests(status?: string) {
  return useQuery({
    queryKey: [...KEY, status],
    queryFn: () => wdTransferService.listIncoming(status ? { status } : undefined),
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useAcceptWDTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, items, note }: { id: string; items?: Array<{ sku: string; approved_qty: number }>; note?: string }) =>
      wdTransferService.accept(id, items, note),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useRejectWDTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => wdTransferService.reject(id, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function usePackWDTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, items }: { id: string; items?: Array<{ sku: string; packed_qty: number }> }) =>
      wdTransferService.pack(id, items),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDispatchWDTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      details,
    }: {
      id: string;
      details?: { driver_name?: string; driver_phone?: string; vehicle_no?: string; notes?: string };
    }) => wdTransferService.dispatch(id, details),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
