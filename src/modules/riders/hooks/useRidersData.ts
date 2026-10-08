import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ridersService } from "@/services/riders";

export function useRidersLive(enabled = true) {
  return useQuery({ queryKey: ["riders-live"], queryFn: () => ridersService.listLive(), staleTime: 30_000, enabled });
}

export function useRidersDirectory(enabled = true) {
  return useQuery({ queryKey: ["riders-directory"], queryFn: () => ridersService.listDirectory(), staleTime: 60_000, enabled });
}

export function useRidersStats(enabled = true) {
  return useQuery({ queryKey: ["riders-stats"], queryFn: () => ridersService.getStats(), staleTime: 30_000, enabled });
}

export function useRidersPerformance(enabled = true) {
  return useQuery({ queryKey: ["riders-performance"], queryFn: () => ridersService.getPerformance(), staleTime: 60_000, enabled });
}

export function useRidersEarnings(enabled = true) {
  return useQuery({ queryKey: ["riders-earnings"], queryFn: () => ridersService.getEarnings(), staleTime: 60_000, enabled });
}

export function useRidersIncidents(enabled = true) {
  return useQuery({ queryKey: ["riders-incidents"], queryFn: () => ridersService.getIncidents(), staleTime: 60_000, enabled });
}

export function useUnassignedOrders(enabled: boolean, q?: string) {
  return useQuery({
    queryKey: ["riders-unassigned-orders", q ?? ""],
    queryFn: () => ridersService.listUnassignedOrders(q),
    enabled,
    staleTime: 15_000,
  });
}

export function useAssignOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, riderId, note }: { orderId: string; riderId: string; note?: string }) =>
      ridersService.assignOrder(orderId, riderId, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["riders-live"] });
      queryClient.invalidateQueries({ queryKey: ["riders-unassigned-orders"] });
      queryClient.invalidateQueries({ queryKey: ["riders-stats"] });
    },
  });
}
