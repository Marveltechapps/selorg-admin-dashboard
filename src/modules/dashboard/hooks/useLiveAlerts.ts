import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

export function useLiveAlerts() {
  const live = useOpsConnection();
  const query = useQuery({
    queryKey: ["dashboard", "live-alerts"],
    queryFn: () => dashboardService.getLiveAlerts(),
    refetchInterval: live ? 20_000 : 8_000,
  });
  return { ...query, live };
}
