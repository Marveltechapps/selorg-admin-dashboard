import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard", "snapshot"],
    queryFn: () => dashboardService.getSnapshot(),
    refetchInterval: 60_000,
  });
}
