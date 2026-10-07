import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { pickingService } from "@/services/darkstore";

export function usePickingOrders(date?: string) {
  return useQuery({
    queryKey: ["darkstore-picking-orders", date ?? "today"],
    queryFn: () => pickingService.list(date),
    refetchInterval: 15_000,
  });
}

export function useEligiblePickers(orderId: string | null) {
  return useQuery({
    queryKey: ["darkstore-eligible-pickers", orderId],
    queryFn: () => pickingService.eligiblePickers(orderId as string),
    enabled: Boolean(orderId),
    staleTime: 10_000,
  });
}

function refreshFloor(qc: QueryClient) {
  void qc.invalidateQueries({ queryKey: ["darkstore-picking-orders"] });
  void qc.invalidateQueries({ queryKey: ["darkstore-bags"] });
  void qc.invalidateQueries({ queryKey: ["staging-racks"] });
}

export function useStartPicking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, pickerId }: { orderId: string; pickerId?: string }) =>
      pickingService.start(orderId, pickerId ? { pickerId } : {}),
    onSettled: () => refreshFloor(qc),
  });
}

export function useCompletePicking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => pickingService.complete(orderId),
    onSettled: () => refreshFloor(qc),
  });
}
