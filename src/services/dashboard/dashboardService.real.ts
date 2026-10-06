import { api } from "@/lib/apiClient";
import type { DashboardAlert, DashboardSnapshot, StoreOpsRow } from "@/modules/dashboard/types";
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
  previousTotalOrders?: number;
  previousTotalRevenue?: number;
}

interface GrowthView {
  text: string;
  color: string;
}

/** The API reports 0% growth when the previous period is empty, so show the absolute change instead. */
function growthView(pct: number, current: number, previous: number | undefined, formatAbs: (n: number) => string): GrowthView {
  if (previous === 0) {
    return current > 0 ? { text: `+${formatAbs(current)}`, color: "var(--brand)" } : { text: formatAbs(0), color: "var(--mu)" };
  }
  return { text: `${pct >= 0 ? "+" : ""}${pct}%`, color: pct >= 0 ? "var(--brand)" : "var(--red-tx)" };
}

const formatOrderCount = (n: number) => `${n.toLocaleString("en-IN")} ${n === 1 ? "order" : "orders"}`;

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

interface StoreOperationsDto {
  storeId: string;
  code: string;
  name: string;
  city: string;
  isActive: boolean;
  orders: number;
  picking: number;
  packing: number;
  slaPct: number | null;
}

function mapStoreRow(s: StoreOperationsDto): StoreOpsRow {
  const sla = s.slaPct;
  const slaColor = sla == null ? "var(--mu)" : sla >= 95 ? "var(--brand)" : sla >= 90 ? "var(--amber-tx)" : "var(--red-tx)";
  const [status, badgeTone]: [string, StoreOpsRow["badgeTone"]] = !s.isActive
    ? ["Offline", "red"]
    : sla != null && sla < 90
      ? ["At risk", "red"]
      : sla != null && sla < 95
        ? ["Watch", "amber"]
        : ["Open", "green"];
  return {
    name: s.name,
    city: s.city || s.code || "—",
    orders: s.orders,
    pick: s.picking,
    pack: s.packing,
    sla: sla == null ? "—" : `${sla}%`,
    slaColor,
    status,
    badgeTone,
  };
}

interface LiveAlertDto {
  id: string;
  title: string;
  detail: string;
  severity: "critical" | "warning" | "info";
  at: string;
  linkTo: string;
}

const ALERT_COLOR: Record<LiveAlertDto["severity"], string> = {
  critical: "var(--red-tx)",
  warning: "var(--amber-tx)",
  info: "#8a5cd6",
};

function formatAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 60_000) return "now";
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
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

function mapAlert(alert: LiveAlertDto): DashboardAlert {
  return {
    id: alert.id,
    title: alert.title,
    detail: alert.detail,
    color: ALERT_COLOR[alert.severity] ?? ALERT_COLOR.warning,
    ago: formatAgo(alert.at),
    linkTo: alert.linkTo,
    severity: alert.severity,
  };
}

const ALERTS_UNAVAILABLE: DashboardAlert = {
  id: "alerts-unavailable",
  title: "Alerts unavailable",
  detail: "The command centre could not load live alerts. Refresh to try again.",
  color: "var(--red-tx)",
  ago: "now",
  linkTo: "/dashboard",
};

async function loadAlerts(): Promise<DashboardAlert[]> {
  const liveAlerts = await safeGet<LiveAlertDto[]>("/api/v1/admin/analytics/live-alerts");
  return liveAlerts ? liveAlerts.map(mapAlert) : [ALERTS_UNAVAILABLE];
}

export const realDashboardService: DashboardService = {
  async getSnapshot(range: DashboardRange = "30d"): Promise<DashboardSnapshot> {
    const q = `?range=${range}`;

    const [metrics, ops, payments, peakHours, alerts, storeOps] = await Promise.all([
      safeGet<RealtimeMetrics>(`/api/v1/admin/analytics/realtime${q}`),
      safeGet<OperationalMetrics>(`/api/v1/admin/analytics/operational${q}`),
      safeGet<PaymentMethod[]>(`/api/v1/admin/analytics/payment-methods${q}`),
      safeGet<PeakHour[]>(`/api/v1/admin/analytics/peak-hours${q}`),
      loadAlerts(),
      safeGet<StoreOperationsDto[]>(`/api/v1/admin/analytics/store-operations${q}`),
    ]);

    const m = metrics;
    const o = ops;

    const rl = rangeLabel(range);
    const ordersGrowth = m ? growthView(m.ordersGrowth, m.totalOrders, m.previousTotalOrders, formatOrderCount) : null;
    const revenueGrowth = m ? growthView(m.revenueGrowth, m.totalRevenue, m.previousTotalRevenue, formatRupees) : null;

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
          value: m ? m.totalOrders.toLocaleString("en-IN") : "—",
          delta: ordersGrowth ? `${ordersGrowth.text} vs prev period` : "Unavailable",
          deltaColor: ordersGrowth?.color ?? "var(--mu)",
          icon: "orders",
        },
        {
          label: `Revenue`,
          value: m ? formatRupees(m.totalRevenue) : "—",
          delta: revenueGrowth ? `${revenueGrowth.text} vs prev period` : "Collected payments only",
          deltaColor: revenueGrowth?.color ?? "var(--mu)",
          icon: "revenue",
        },
        {
          label: "Avg order value",
          value: m ? `₹${m.averageOrderValue.toLocaleString("en-IN")}` : "—",
          delta: m ? `${m.conversionRate}% conversion` : "Unavailable",
          deltaColor: "var(--mu)",
          icon: "sla",
        },
        {
          label: "Active customers",
          value: m ? m.activeUsers.toLocaleString("en-IN") : "—",
          delta: m ? formatDelta(m.usersGrowth, "vs prev period") : "Unavailable",
          deltaColor: m && m.usersGrowth >= 0 ? "var(--brand)" : "var(--red-tx)",
          icon: "active",
        },
      ],

      opsKpis: [
        { label: "Total orders", value: m ? m.totalOrders.toLocaleString("en-IN") : "—" },
        { label: "Revenue", value: m ? formatRupees(m.totalRevenue) : "—" },
        { label: "Avg order value", value: m ? `₹${m.averageOrderValue}` : "—" },
        { label: "Fulfilment rate", value: o ? `${o.orderFulfillmentRate}%` : "—", color: o && o.orderFulfillmentRate >= 90 ? "var(--brand)" : "var(--red-tx)" },
        { label: "Cancellation rate", value: o ? `${o.cancellationRate}%` : "—", color: o && o.cancellationRate <= 5 ? "var(--brand)" : "var(--red-tx)" },
        { label: "Orders growth", value: ordersGrowth?.text ?? "—", color: ordersGrowth?.color ?? "var(--mu)" },
      ],

      hourly: hourly.length > 0 ? hourly : Array.from({ length: 24 }, (_, i) => ({
        hour: String(i).padStart(2, "0"),
        heightPct: 0,
        pendingPct: 0,
      })),

      alerts,

      storeRows: (storeOps ?? []).map(mapStoreRow),

      supply: [
        { value: m ? formatRupees(m.totalRevenue) : "—", label: `Collected revenue (${rl})` },
        { value: m ? m.totalOrders.toLocaleString("en-IN") : "—", label: `Orders (${rl})` },
        { value: m ? m.activeUsers.toLocaleString("en-IN") : "—", label: "Unique customers" },
        { value: m ? `₹${m.averageOrderValue}` : "—", label: "Avg order value" },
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

  getLiveAlerts() {
    return loadAlerts();
  },
};
