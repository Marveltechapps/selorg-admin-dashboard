import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { analyticsService } from "@/services/analytics";
import type { AnalyticsRange } from "@/services/analytics";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

/** Live reports: pushed refreshes while connected, polling as the fallback; the old range stays on screen while a new one loads. */
function useLiveReport<T>(name: string, range: AnalyticsRange, fetch: (range: AnalyticsRange) => Promise<T>) {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: ["analytics", name, range],
    queryFn: () => fetch(range),
    staleTime: 0,
    refetchInterval: connected ? 60_000 : 30_000,
    placeholderData: keepPreviousData,
  });
}

export const useRealtimeMetrics = (range: AnalyticsRange) =>
  useLiveReport("realtime", range, (r) => analyticsService.getRealtimeMetrics(r));

export const useTimeSeries = (range: AnalyticsRange) =>
  useLiveReport("timeseries", range, (r) => analyticsService.getTimeSeries(r));

export const useProducts = (range: AnalyticsRange) =>
  useLiveReport("products", range, (r) => analyticsService.getProducts(r));

export const useCategories = (range: AnalyticsRange) =>
  useLiveReport("categories", range, (r) => analyticsService.getCategories(r));

export const useGrowthTrends = (range: AnalyticsRange) =>
  useLiveReport("growth", range, (r) => analyticsService.getGrowthTrends(r));

export const useOperationalMetrics = (range: AnalyticsRange) =>
  useLiveReport("operational", range, (r) => analyticsService.getOperationalMetrics(r));

export const usePeakHours = (range: AnalyticsRange) =>
  useLiveReport("peak-hours", range, (r) => analyticsService.getPeakHours(r));

export const useRegional = (range: AnalyticsRange) =>
  useLiveReport("regional", range, (r) => analyticsService.getRegional(r));

export const useCustomerMetrics = (range: AnalyticsRange) =>
  useLiveReport("customers", range, (r) => analyticsService.getCustomerMetrics(r));

export const usePaymentMethods = (range: AnalyticsRange) =>
  useLiveReport("payment-methods", range, (r) => analyticsService.getPaymentMethods(r));

export const useFinancialSummary = (range: AnalyticsRange) =>
  useLiveReport("financial-summary", range, (r) => analyticsService.getFinancialSummary(r));

export const usePickerReport = (range: AnalyticsRange) =>
  useLiveReport("pickers", range, (r) => analyticsService.getPickerReport(r));

export const useRiderReport = (range: AnalyticsRange) =>
  useLiveReport("riders", range, (r) => analyticsService.getRiderReport(r));

export const useRevenueBreakdown = (range: AnalyticsRange) =>
  useLiveReport("revenue", range, (r) => analyticsService.getRevenueBreakdown(r));
