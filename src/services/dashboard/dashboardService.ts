import type { DashboardSnapshot } from "@/modules/dashboard/types";

export interface DashboardService {
  getSnapshot(): Promise<DashboardSnapshot>;
}
