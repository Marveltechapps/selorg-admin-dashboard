export type AnalyticsRange = "24h" | "7d" | "30d" | "90d";

export interface RealtimeMetrics {
  totalRevenue: number;
  totalOrders: number;
  activeUsers: number;
  averageOrderValue: number;
  revenueGrowth: number;
  ordersGrowth: number;
}

export interface TimeSeriesPoint {
  timestamp: string;
  revenue: number;
  orders: number;
  users: number;
}

export interface ProductRow {
  id: string;
  name: string;
  sku: string;
  category: string;
  totalRevenue: number;
  unitsSold: number;
  averagePrice: number;
  stockLevel: number;
}

export interface CategoryRow {
  category: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  percentageOfTotal: number;
}

export interface GrowthRow {
  period: string;
  revenue: number;
  orders: number;
  revenueGrowth: number;
  ordersGrowth: number;
}

export interface OperationalMetrics {
  cancellationRate: number;
  orderFulfillmentRate: number;
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  refundRate?: number;
  totalOrders?: number;
  deliveredOrders?: number;
  cancelledOrders?: number;
}

export interface PeakHourRow {
  hour: string;
  orders: number;
  revenue: number;
}

export interface RegionalRow {
  region: string;
  revenue: number;
  orders: number;
  activeUsers: number;
}

export interface CustomerMetrics {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  customerRetentionRate: number;
  averageLifetimeValue: number;
  churnRate: number;
  /** New app sign-ups in the period, whether or not they ordered. */
  signups?: number;
}

export interface PaymentMethodRow {
  method: string;
  transactions: number;
  revenue: number;
  percentage: number;
}

export interface FinancialSummary {
  totalRevenue: number;
  totalOrders: number;
  totalDiscount: number;
  totalDeliveryFee: number;
  averageOrderValue: number;
}

export interface RevenueBreakdownRow {
  category: string;
  value: number;
  percentage: number;
  color: string;
}

export interface EmployeeReportRow {
  id: string;
  name: string;
  code: string;
  store: string;
  role: "picker" | "rider";
  shifts: number;
  hours: number;
  orders: number;
  items: number;
  accuracy: number | null;
  avgMinutes: number | null;
  onTimeRate: number | null;
  status: string;
  online: boolean;
}

export interface IAnalyticsService {
  getRealtimeMetrics(range: AnalyticsRange): Promise<RealtimeMetrics>;
  getTimeSeries(range: AnalyticsRange): Promise<TimeSeriesPoint[]>;
  getProducts(range: AnalyticsRange): Promise<ProductRow[]>;
  getCategories(range: AnalyticsRange): Promise<CategoryRow[]>;
  getGrowthTrends(range: AnalyticsRange): Promise<GrowthRow[]>;
  getOperationalMetrics(range: AnalyticsRange): Promise<OperationalMetrics>;
  getPeakHours(range: AnalyticsRange): Promise<PeakHourRow[]>;
  getRegional(range: AnalyticsRange): Promise<RegionalRow[]>;
  getCustomerMetrics(range: AnalyticsRange): Promise<CustomerMetrics>;
  getPaymentMethods(range: AnalyticsRange): Promise<PaymentMethodRow[]>;
  getFinancialSummary(range: AnalyticsRange): Promise<FinancialSummary>;
  getRevenueBreakdown(range: AnalyticsRange): Promise<RevenueBreakdownRow[]>;
  getPickerReport(range: AnalyticsRange): Promise<EmployeeReportRow[]>;
  getRiderReport(range: AnalyticsRange): Promise<EmployeeReportRow[]>;
}
