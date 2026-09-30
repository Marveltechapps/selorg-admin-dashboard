import { useQuery } from "@tanstack/react-query";
import { analyticsService } from "@/services/analytics";
import type { AnalyticsRange } from "@/services/analytics";

export function useRealtimeMetrics(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "realtime", range],
    queryFn: () => analyticsService.getRealtimeMetrics(range),
  });
}

export function useTimeSeries(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "timeseries", range],
    queryFn: () => analyticsService.getTimeSeries(range),
  });
}

export function useProducts(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "products", range],
    queryFn: () => analyticsService.getProducts(range),
  });
}

export function useCategories(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "categories", range],
    queryFn: () => analyticsService.getCategories(range),
  });
}

export function useGrowthTrends(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "growth", range],
    queryFn: () => analyticsService.getGrowthTrends(range),
  });
}

export function useOperationalMetrics(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "operational", range],
    queryFn: () => analyticsService.getOperationalMetrics(range),
  });
}

export function usePeakHours(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "peak-hours", range],
    queryFn: () => analyticsService.getPeakHours(range),
  });
}

export function useRegional(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "regional", range],
    queryFn: () => analyticsService.getRegional(range),
  });
}

export function useCustomerMetrics(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "customers", range],
    queryFn: () => analyticsService.getCustomerMetrics(range),
  });
}

export function usePaymentMethods(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "payment-methods", range],
    queryFn: () => analyticsService.getPaymentMethods(range),
  });
}

export function useFinancialSummary(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "financial-summary", range],
    queryFn: () => analyticsService.getFinancialSummary(range),
  });
}

export function usePickerReport(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "pickers", range],
    queryFn: () => analyticsService.getPickerReport(range),
  });
}

export function useRiderReport(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "riders", range],
    queryFn: () => analyticsService.getRiderReport(range),
  });
}

export function useRevenueBreakdown(range: AnalyticsRange) {
  return useQuery({
    queryKey: ["analytics", "revenue", range],
    queryFn: () => analyticsService.getRevenueBreakdown(range),
  });
}
