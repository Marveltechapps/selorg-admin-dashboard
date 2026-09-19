import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard";

export type DashboardRange = "7d" | "30d" | "90d";

export function useDashboard(range: DashboardRange = "30d") {
  return useQuery({
    queryKey: ["dashboard", "snapshot", range],
    queryFn: () => dashboardService.getSnapshot(range),
    refetchInterval: 60_000,
  });
}
