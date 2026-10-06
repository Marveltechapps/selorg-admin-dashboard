import { useQuery } from "@tanstack/react-query";
import { pickingService } from "@/services/darkstore";

export function usePickingOrders(date?: string) {
  return useQuery({
    queryKey: ["darkstore-picking-orders", date ?? "today"],
    queryFn: () => pickingService.list(date),
    refetchInterval: 15_000,
  });
}
