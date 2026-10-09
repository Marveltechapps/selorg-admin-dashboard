import { api } from "@/lib/apiClient";
import type {
  AnalyticsRange,
  RealtimeMetrics,
  TimeSeriesPoint,
  ProductRow,
  CategoryRow,
  GrowthRow,
  OperationalMetrics,
  PeakHourRow,
  RegionalRow,
  CustomerMetrics,
  PaymentMethodRow,
  FinancialSummary,
  RevenueBreakdownRow,
  EmployeeReportRow,
  IAnalyticsService,
} from "./analyticsService";

const BASE = "/api/v1/admin/analytics";

const asList = <T>(res: T[] | null | undefined): T[] => (Array.isArray(res) ? res : []);

/** Errors propagate so the report shows "couldn't load" instead of a row of zeros that looks like real data. */
export const realAnalyticsService: IAnalyticsService = {
  getRealtimeMetrics: (range: AnalyticsRange) => api.get<RealtimeMetrics>(`${BASE}/realtime`, { range }),

  getTimeSeries: async (range: AnalyticsRange) => asList(await api.get<TimeSeriesPoint[]>(`${BASE}/timeseries`, { range })),

  getProducts: async (range: AnalyticsRange) => asList(await api.get<ProductRow[]>(`${BASE}/products`, { range })),

  getCategories: async (range: AnalyticsRange) => asList(await api.get<CategoryRow[]>(`${BASE}/categories`, { range })),

  getGrowthTrends: async (range: AnalyticsRange) => asList(await api.get<GrowthRow[]>(`${BASE}/growth`, { range })),

  getOperationalMetrics: (range: AnalyticsRange) => api.get<OperationalMetrics>(`${BASE}/operational`, { range }),

  getPeakHours: async (range: AnalyticsRange) => asList(await api.get<PeakHourRow[]>(`${BASE}/peak-hours`, { range })),

  getRegional: async (range: AnalyticsRange) => asList(await api.get<RegionalRow[]>(`${BASE}/regional`, { range })),

  getCustomerMetrics: (range: AnalyticsRange) => api.get<CustomerMetrics>(`${BASE}/customers`, { range }),

  getPaymentMethods: async (range: AnalyticsRange) =>
    asList(await api.get<PaymentMethodRow[]>(`${BASE}/payment-methods`, { range })),

  getFinancialSummary: (range: AnalyticsRange) => api.get<FinancialSummary>(`${BASE}/financial-summary`, { range }),

  getRevenueBreakdown: async (range: AnalyticsRange) =>
    asList(await api.get<RevenueBreakdownRow[]>(`${BASE}/revenue`, { range })),

  getPickerReport: async (range: AnalyticsRange) => asList(await api.get<EmployeeReportRow[]>(`${BASE}/pickers`, { range })),

  getRiderReport: async (range: AnalyticsRange) =>
    asList(await api.get<EmployeeReportRow[]>(`${BASE}/rider-performance`, { range })),
};
