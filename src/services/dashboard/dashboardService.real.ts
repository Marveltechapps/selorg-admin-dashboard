import { api } from "@/lib/apiClient";
import type { DashboardSnapshot } from "@/modules/dashboard/types";
import type { DashboardService } from "./dashboardService";
import type { DashboardRange } from "@/modules/dashboard/hooks/useDashboard";

interface RealtimeMetrics {
  totalRevenue: number;
  totalOrders: number;
  activeUsers: number;
  averageOrderValue: number;
  revenueGrowth: number;
  ordersGrowth: number;
  usersGrowth: number;
  conversionRate: number;
}

interface OperationalMetrics {
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  cancellationRate: number;
  refundRate: number;
  averageRating: number;
  orderFulfillmentRate: number;
}

interface PaymentMethod {
  method: string;
  transactions: number;
  revenue: number;
  percentage: number;
}

interface PeakHour {
  hour: string;
  orders: number;
  revenue: number;
}

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
}

function formatDelta(pct: number, label: string): string {
  const sign = pct >= 0 ? "+" : "";
  return `${sign}${pct}% ${label}`;
}

function rangeLabel(range: DashboardRange): string {
  return range === "7d" ? "last 7 days" : range === "90d" ? "last 90 days" : "last 30 days";
}

async function safeGet<T>(path: string): Promise<T | null> {
  try {
    return await api.get<T>(path);
  } catch {
    return null;
  }
}

export const realDashboardService: DashboardService = {
  async getSnapshot(range: DashboardRange = "30d"): Promise<DashboardSnapshot> {
    const q = `?range=${range}`;

    const [metrics, ops, payments, peakHours] = await Promise.all([
      safeGet<RealtimeMetrics>(`/api/v1/admin/analytics/realtime${q}`),
      safeGet<OperationalMetrics>(`/api/v1/admin/analytics/operational${q}`),
      safeGet<PaymentMethod[]>(`/api/v1/admin/analytics/payment-methods${q}`),
      safeGet<PeakHour[]>(`/api/v1/admin/analytics/peak-hours${q}`),
    ]);

    const m: RealtimeMetrics = metrics ?? {
      totalRevenue: 0, totalOrders: 0, activeUsers: 0, averageOrderValue: 0,
      revenueGrowth: 0, ordersGrowth: 0, usersGrowth: 0, conversionRate: 0,
    };
    const o: OperationalMetrics = ops ?? {
      averageDeliveryTime: 0, onTimeDeliveryRate: 0, cancellationRate: 0,
      refundRate: 0, averageRating: 0, orderFulfillmentRate: 0,
    };

    const rl = rangeLabel(range);

    // Build hourly chart from peak hours data
    const maxOrders = Math.max(...(peakHours ?? []).map((h) => h.orders), 1);
    const hourly = (peakHours ?? []).map((h, i) => ({
      hour: String(i).padStart(2, "0"),
      heightPct: Math.round((h.orders / maxOrders) * 100),
      pendingPct: 0,
    }));

    // Payment method breakdown for supply panel
    const paymentRows = (payments ?? []).slice(0, 3);

    return {
      heroKpis: [
        {
          label: `Total orders`,
          value: m.totalOrders.toLocaleString("en-IN"),
          delta: formatDelta(m.ordersGrowth, "vs prev period"),
          deltaColor: m.ordersGrowth >= 0 ? "var(--brand)" : "var(--red-tx)",
          icon: "orders",
        },
        {
          label: `Revenue`,
          value: formatRupees(m.totalRevenue),
          delta: formatDelta(m.revenueGrowth, "vs prev period"),
          deltaColor: m.revenueGrowth >= 0 ? "var(--brand)" : "var(--red-tx)",
          icon: "revenue",
        },
        {
          label: "Avg order value",
          value: `₹${m.averageOrderValue.toLocaleString("en-IN")}`,
          delta: `${m.conversionRate}% conversion`,
          deltaColor: "var(--mu)",
          icon: "sla",
        },
        {
          label: "Active customers",
          value: m.activeUsers.toLocaleString("en-IN"),
          delta: formatDelta(m.usersGrowth, "vs prev period"),
          deltaColor: m.usersGrowth >= 0 ? "var(--brand)" : "var(--red-tx)",
          icon: "active",
        },
      ],

      opsKpis: [
        { label: "Total orders", value: m.totalOrders.toLocaleString("en-IN") },
        { label: "Revenue", value: formatRupees(m.totalRevenue) },
        { label: "Avg order value", value: `₹${m.averageOrderValue}` },
        { label: "Fulfilment rate", value: `${o.orderFulfillmentRate}%`, color: o.orderFulfillmentRate >= 90 ? "var(--brand)" : "var(--red-tx)" },
        { label: "Cancellation rate", value: `${o.cancellationRate}%`, color: o.cancellationRate <= 5 ? "var(--brand)" : "var(--red-tx)" },
        { label: "Orders growth", value: `${m.ordersGrowth >= 0 ? "+" : ""}${m.ordersGrowth}%`, color: m.ordersGrowth >= 0 ? "var(--brand)" : "var(--red-tx)" },
      ],

      hourly: hourly.length > 0 ? hourly : Array.from({ length: 24 }, (_, i) => ({
        hour: String(i).padStart(2, "0"),
        heightPct: 0,
        pendingPct: 0,
      })),

      alerts: [],

      storeRows: [],

      supply: [
        { value: formatRupees(m.totalRevenue), label: `Revenue (${rl})` },
        { value: m.totalOrders.toLocaleString("en-IN"), label: `Orders (${rl})` },
        { value: m.activeUsers.toLocaleString("en-IN"), label: "Unique customers" },
        { value: `₹${m.averageOrderValue}`, label: "Avg order value" },
      ],

      delivery: paymentRows.length > 0
        ? paymentRows.map((p) => ({
            label: p.method,
            value: `${p.percentage}%`,
            pct: p.percentage,
            color: "var(--brand)",
          }))
        : [
            { label: "No payment data yet", value: "—", pct: 0, color: "var(--mu)" },
          ],
    };
  },
};
