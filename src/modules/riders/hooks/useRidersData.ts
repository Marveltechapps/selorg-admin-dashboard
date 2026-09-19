import { useQuery } from "@tanstack/react-query";
import { ridersService } from "@/services/riders";

export function useRidersLive() {
  return useQuery({ queryKey: ["riders-live"], queryFn: () => ridersService.listLive(), staleTime: 30_000 });
}

export function useRidersDirectory() {
  return useQuery({ queryKey: ["riders-directory"], queryFn: () => ridersService.listDirectory(), staleTime: 60_000 });
}

export function useRidersStats() {
  return useQuery({ queryKey: ["riders-stats"], queryFn: () => ridersService.getStats(), staleTime: 30_000 });
}

export function useRidersPerformance() {
  return useQuery({ queryKey: ["riders-performance"], queryFn: () => ridersService.getPerformance(), staleTime: 60_000 });
}

export function useRidersEarnings() {
  return useQuery({ queryKey: ["riders-earnings"], queryFn: () => ridersService.getEarnings(), staleTime: 60_000 });
}

export function useRidersIncidents() {
  return useQuery({ queryKey: ["riders-incidents"], queryFn: () => ridersService.getIncidents(), staleTime: 60_000 });
}
