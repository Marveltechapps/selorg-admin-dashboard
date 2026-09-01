import { mockDashboardService } from "@/services/dashboard/dashboardService.mock";
import { realDashboardService } from "@/services/dashboard/dashboardService.real";
import type { DashboardService } from "@/services/dashboard/dashboardService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const dashboardService: DashboardService = USE_MOCKS ? mockDashboardService : realDashboardService;
