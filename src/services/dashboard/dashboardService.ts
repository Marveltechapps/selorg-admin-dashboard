import type { DashboardAlert, DashboardSnapshot } from "@/modules/dashboard/types";
import type { DashboardRange } from "@/modules/dashboard/hooks/useDashboard";

export interface DashboardService {
  getSnapshot(range?: DashboardRange): Promise<DashboardSnapshot>;
  getLiveAlerts(): Promise<DashboardAlert[]>;
}
