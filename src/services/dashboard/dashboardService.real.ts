import { api } from "@/lib/apiClient";
import type { DashboardSnapshot } from "@/modules/dashboard/types";
import type { DashboardService } from "./dashboardService";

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

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
}

function formatDelta(pct: number, suffix = "vs yesterday"): string {
  const sign = pct >= 0 ? "+" : "";
  return `${sign}${pct}% ${suffix}`;
}

function transform(m: RealtimeMetrics): DashboardSnapshot {
  return {
    heroKpis: [
      {
        label: "Orders today",
        value: m.totalOrders.toLocaleString("en-IN"),
        delta: formatDelta(m.ordersGrowth),
        deltaColor: m.ordersGrowth >= 0 ? "var(--brand)" : "var(--red-tx)",
        icon: "orders",
      },
      {
        label: "Revenue today",
        value: formatRupees(m.totalRevenue),
        delta: formatDelta(m.revenueGrowth),
        deltaColor: m.revenueGrowth >= 0 ? "var(--brand)" : "var(--red-tx)",
        icon: "revenue",
      },
      {
        label: "Active users",
        value: m.activeUsers.toLocaleString("en-IN"),
        delta: formatDelta(m.usersGrowth),
        deltaColor: m.usersGrowth >= 0 ? "var(--brand)" : "var(--red-tx)",
        icon: "active",
      },
      {
        label: "Avg order value",
        value: `₹${m.averageOrderValue.toLocaleString("en-IN")}`,
        delta: `${m.conversionRate}% conversion`,
        deltaColor: "var(--mu)",
        icon: "sla",
      },
    ],
    opsKpis: [
      { label: "Total orders", value: m.totalOrders.toLocaleString("en-IN") },
      { label: "Revenue", value: formatRupees(m.totalRevenue) },
      { label: "Active users", value: m.activeUsers.toLocaleString("en-IN") },
      { label: "Avg order value", value: `₹${m.averageOrderValue}` },
      { label: "Order growth", value: `${m.ordersGrowth > 0 ? "+" : ""}${m.ordersGrowth}%`, color: m.ordersGrowth >= 0 ? "var(--brand)" : "var(--red-tx)" },
      { label: "Revenue growth", value: `${m.revenueGrowth > 0 ? "+" : ""}${m.revenueGrowth}%`, color: m.revenueGrowth >= 0 ? "var(--brand)" : "var(--red-tx)" },
    ],
    // Hourly breakdown not available from /realtime — show empty bars as placeholder
    hourly: Array.from({ length: 12 }, (_, i) => ({
      hour: String(9 + i).padStart(2, "0"),
      heightPct: 0,
      pendingPct: 0,
    })),
    alerts: [],
    storeRows: [],
    supply: [
      { value: formatRupees(m.totalRevenue), label: "Revenue today" },
      { value: m.totalOrders.toLocaleString("en-IN"), label: "Orders today" },
      { value: m.activeUsers.toLocaleString("en-IN"), label: "Active users" },
      { value: `₹${m.averageOrderValue}`, label: "Avg order value" },
    ],
    delivery: [
      { label: "Orders growth", value: `${m.ordersGrowth}%`, pct: Math.min(100, Math.abs(m.ordersGrowth)), color: m.ordersGrowth >= 0 ? "var(--brand)" : "var(--red-tx)" },
      { label: "Revenue growth", value: `${m.revenueGrowth}%`, pct: Math.min(100, Math.abs(m.revenueGrowth)), color: m.revenueGrowth >= 0 ? "var(--brand)" : "var(--red-tx)" },
    ],
  };
}

export const realDashboardService: DashboardService = {
  async getSnapshot(): Promise<DashboardSnapshot> {
    try {
      const metrics = await api.get<RealtimeMetrics>("/api/v1/admin/analytics/realtime");
      return transform(metrics);
    } catch {
      // If analytics endpoint fails (no data yet), return an empty-but-safe snapshot
      return transform({
        totalRevenue: 0,
        totalOrders: 0,
        activeUsers: 0,
        averageOrderValue: 0,
        revenueGrowth: 0,
        ordersGrowth: 0,
        usersGrowth: 0,
        conversionRate: 0,
      });
    }
  },
};
