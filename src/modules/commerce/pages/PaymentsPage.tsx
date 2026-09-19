import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { KpiStrip } from "@/components/ui/KpiStrip";
import type { Tone } from "@/types/common";
import styles from "./PaymentsPage.module.css";

interface Payment {
  id: string;
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  amount: number;
  methodType: string;
  status: string;
  gatewayRef: string;
  createdAt: string;
}

interface Summary {
  totalReceivedToday: number;
  pendingSettlementsAmount: number;
  failedPaymentsRatePercent: number;
  failedPaymentsCount: number;
}

const METHOD_LABEL: Record<string, string> = { upi: "UPI", card: "Card", cod: "COD", net_banking: "Net Banking", wallet: "Wallet" };
const STATUS_BADGE: Record<string, { label: string; tone: Tone }> = {
  success:    { label: "Success",    tone: "green" },
  completed:  { label: "Success",    tone: "green" },
  pending:    { label: "Pending",    tone: "amber" },
  failed:     { label: "Failed",     tone: "red" },
  processing: { label: "Processing", tone: "blue" },
};

function formatRupees(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

function usePayments() {
  return useQuery({
    queryKey: ["finance-payments"],
    queryFn: async () => {
      try {
        const res = await api.get<{ items?: Payment[] } | Payment[]>("/api/v1/admin/finance/customer-payments?limit=50");
        return (Array.isArray(res) ? res : (res as { items?: Payment[] }).items ?? [])
          .map((p: Payment & { _id?: string }) => ({ ...p, id: p.id || String(p._id) }));
      } catch { return [] as Payment[]; }
    },
  });
}

function useSummary() {
  return useQuery({
    queryKey: ["finance-summary"],
    queryFn: async () => {
      try { return await api.get<Summary>("/api/v1/admin/finance/dashboard/summary"); }
      catch { return null; }
    },
  });
}

const TABS = ["All", "Success", "Pending", "Failed"] as const;

export function PaymentsPage() {
  const { data: payments, isLoading, isError, refetch } = usePayments();
  const { data: summary } = useSummary();
  const [tab, setTab] = useState<typeof TABS[number]>("All");
  const [query, setQuery] = useState("");

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load payments." onRetry={() => refetch()} />;

  const filtered = (payments ?? []).filter((p) => {
    const matchTab = tab === "All" ? true
      : tab === "Success" ? (p.status === "success" || p.status === "completed")
      : tab === "Pending" ? p.status === "pending"
      : p.status === "failed";
    const q = query.toLowerCase();
    const matchQ = !q || (p.customerName + p.orderNumber + p.gatewayRef).toLowerCase().includes(q);
    return matchTab && matchQ;
  });

  const kpis = [
    { label: "Total today", value: summary ? formatRupees(summary.totalReceivedToday) : "—" },
    { label: "Pending settlements", value: summary ? formatRupees(summary.pendingSettlementsAmount) : "—" },
    { label: "Failed rate", value: summary ? `${summary.failedPaymentsRatePercent.toFixed(1)}%` : "—" },
    { label: "Failed count", value: summary ? String(summary.failedPaymentsCount) : "—" },
    { label: "Total payments", value: String((payments ?? []).length) },
    { label: "Successful", value: String((payments ?? []).filter(p => p.status === "success" || p.status === "completed").length) },
  ];

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="payments" />

      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {TABS.map((t) => (
            <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <input
          className={styles.search}
          placeholder="Search customer, order, gateway ref…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No payments match this filter" />
      ) : (
        <Card className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Order</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Gateway Ref</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const badge = STATUS_BADGE[p.status] ?? { label: p.status, tone: "grey" as Tone };
                return (
                  <tr key={p.id || p.gatewayRef}>
                    <td>
                      <div className={styles.name}>{p.customerName}</div>
                      <div className={styles.email}>{p.customerEmail}</div>
                    </td>
                    <td className={styles.mono}>{p.orderNumber || "—"}</td>
                    <td className={styles.amount}>₹{p.amount?.toLocaleString("en-IN")}</td>
                    <td>{METHOD_LABEL[p.methodType] ?? p.methodType ?? "—"}</td>
                    <td className={styles.mono}>{p.gatewayRef || "—"}</td>
                    <td className={styles.meta}>{p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                    <td><Badge label={badge.label} tone={badge.tone} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
