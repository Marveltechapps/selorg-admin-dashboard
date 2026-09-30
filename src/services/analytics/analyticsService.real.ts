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

const defaultRealtime: RealtimeMetrics = {
  totalRevenue: 0,
  totalOrders: 0,
  activeUsers: 0,
  averageOrderValue: 0,
  revenueGrowth: 0,
  ordersGrowth: 0,
};

const defaultOperational: OperationalMetrics = {
  cancellationRate: 0,
  orderFulfillmentRate: 0,
  averageDeliveryTime: 0,
  onTimeDeliveryRate: 0,
};

const defaultCustomer: CustomerMetrics = {
  totalCustomers: 0,
  newCustomers: 0,
  returningCustomers: 0,
  customerRetentionRate: 0,
  averageLifetimeValue: 0,
  churnRate: 0,
};

const defaultFinancial: FinancialSummary = {
  totalRevenue: 0,
  totalOrders: 0,
  totalDiscount: 0,
  totalDeliveryFee: 0,
  averageOrderValue: 0,
};

export const realAnalyticsService: IAnalyticsService = {
  async getRealtimeMetrics(range: AnalyticsRange): Promise<RealtimeMetrics> {
    try {
      return await api.get<RealtimeMetrics>(`${BASE}/realtime`, { range });
    } catch {
      return { ...defaultRealtime };
    }
  },

  async getTimeSeries(range: AnalyticsRange): Promise<TimeSeriesPoint[]> {
    try {
      return await api.get<TimeSeriesPoint[]>(`${BASE}/timeseries`, { range });
    } catch {
      return [];
    }
  },

  async getProducts(range: AnalyticsRange): Promise<ProductRow[]> {
    try {
      return await api.get<ProductRow[]>(`${BASE}/products`, { range });
    } catch {
      return [];
    }
  },

  async getCategories(range: AnalyticsRange): Promise<CategoryRow[]> {
    try {
      return await api.get<CategoryRow[]>(`${BASE}/categories`, { range });
    } catch {
      return [];
    }
  },

  async getGrowthTrends(range: AnalyticsRange): Promise<GrowthRow[]> {
    try {
      return await api.get<GrowthRow[]>(`${BASE}/growth`, { range });
    } catch {
      return [];
    }
  },

  async getOperationalMetrics(range: AnalyticsRange): Promise<OperationalMetrics> {
    try {
      return await api.get<OperationalMetrics>(`${BASE}/operational`, { range });
    } catch {
      return { ...defaultOperational };
    }
  },

  async getPeakHours(range: AnalyticsRange): Promise<PeakHourRow[]> {
    try {
      return await api.get<PeakHourRow[]>(`${BASE}/peak-hours`, { range });
    } catch {
      return [];
    }
  },

  async getRegional(range: AnalyticsRange): Promise<RegionalRow[]> {
    try {
      return await api.get<RegionalRow[]>(`${BASE}/regional`, { range });
    } catch {
      return [];
    }
  },

  async getCustomerMetrics(range: AnalyticsRange): Promise<CustomerMetrics> {
    try {
      return await api.get<CustomerMetrics>(`${BASE}/customers`, { range });
    } catch {
      return { ...defaultCustomer };
    }
  },

  async getPaymentMethods(range: AnalyticsRange): Promise<PaymentMethodRow[]> {
    try {
      return await api.get<PaymentMethodRow[]>(`${BASE}/payment-methods`, { range });
    } catch {
      return [];
    }
  },

  async getFinancialSummary(range: AnalyticsRange): Promise<FinancialSummary> {
    try {
      return await api.get<FinancialSummary>(`${BASE}/financial-summary`, { range });
    } catch {
      return { ...defaultFinancial };
    }
  },

  async getRevenueBreakdown(range: AnalyticsRange): Promise<RevenueBreakdownRow[]> {
    try {
      return await api.get<RevenueBreakdownRow[]>(`${BASE}/revenue`, { range });
    } catch {
      return [];
    }
  },

  async getPickerReport(range: AnalyticsRange): Promise<EmployeeReportRow[]> {
    return api.get<EmployeeReportRow[]>(`${BASE}/pickers`, { range });
  },

  async getRiderReport(range: AnalyticsRange): Promise<EmployeeReportRow[]> {
    return api.get<EmployeeReportRow[]>(`${BASE}/rider-performance`, { range });
  },
};
