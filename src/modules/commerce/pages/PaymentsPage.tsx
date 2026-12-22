import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import type { Tone } from "@/types/common";
import styles from "./PaymentsPage.module.css";
import { brand } from "@/brand";
import { PaymentsExtension } from "@active-brand-extensions";

type PaymentTab = "success" | "pending" | "failed";

interface Payment {
  id: string;
  orderNumber: string;
  orderStatus: string;
  status: PaymentTab;
  paymentStatus: string;
  amount: number;
  walletAmount: number;
  onlineAmount: number;
  refundStatus: string;
  methodType: string;
  methodLabel: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  riderName: string;
  riderPhone: string;
  gatewayRef: string;
  merchantTxnId?: string;
  gatewayStatus: string;
  createdAt: string;
}

interface PaymentsResponse {
  items: Payment[];
  total: number;
  page: number;
  limit: number;
  counts: Record<"all" | PaymentTab, number>;
  amounts: Record<"all" | PaymentTab, number>;
}

interface Summary {
  totalReceivedToday: number;
  successfulPaymentsToday: number;
  totalReceivedChangePercent: number;
  pendingSettlementsAmount: number;
  pendingSettlementsCount: number;
  pendingCodAmount: number;
  codCollectedAmount: number;
  pendingOnlineAmount: number;
  failedPaymentsCount: number;
  failedPaymentsRatePercent: number;
  successfulPaymentsCount: number;
  totalPaymentsCount: number;
}

const PAGE_SIZE = 50;

const METHOD_LABEL: Record<string, string> = { upi: "UPI", card: "Card", cod: "COD", digital: "Online", wallet: "Wallet" };

const STATUS_BADGE: Record<string, { label: string; tone: Tone }> = {
  paid:        { label: "Success",     tone: "green" },
  cod_pending: { label: "COD pending", tone: "amber" },
  pending:     { label: "Pending",     tone: "amber" },
  failed:      { label: "Failed",      tone: "red" },
};

const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: "Placed",
  confirmed: "Confirmed",
  "getting-packed": "Packing",
  "on-the-way": "On the way",
  arrived: "Arrived",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const TABS: Array<{ id: "all" | PaymentTab; label: string }> = [
  { id: "all", label: "All" },
  { id: "success", label: "Success" },
  { id: "pending", label: "Pending" },
  { id: "failed", label: "Failed" },
];

function paymentBadge(p: Payment): { label: string; tone: Tone } {
  if (p.paymentStatus === "paid" && p.methodType === "cod") return { label: "COD collected", tone: "green" };
  return STATUS_BADGE[p.paymentStatus] ?? { label: p.paymentStatus, tone: "grey" };
}

const isReconcilableCod = (p: Payment) => p.paymentStatus === "cod_pending" && p.orderStatus === "delivered";

function formatRupees(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${Math.round(n)}`;
}

function useDebounced<T>(value: T, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function usePayments(tab: "all" | PaymentTab, q: string, page: number) {
  return useQuery({
    queryKey: ["finance-payments", tab, q, page],
    queryFn: () =>
      api.get<PaymentsResponse>("/api/v1/admin/finance/customer-payments", {
        status: tab === "all" ? undefined : tab,
        q: q || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
}

function useSummary() {
  return useQuery({
    queryKey: ["finance-summary"],
    queryFn: () => api.get<Summary>("/api/v1/admin/finance/dashboard/summary"),
    refetchInterval: 30_000,
  });
}

export function PaymentsPage() {
  const [tab, setTab] = useState<"all" | PaymentTab>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(query.trim());

  useEffect(() => setPage(1), [tab, q]);

  const { data, isLoading, isError, isFetching, refetch } = usePayments(tab, q, page);
  const { data: summary } = useSummary();
  const { can } = usePermission();
  const canReconcile = can("payments", "approve");
  const pushToast = useUiStore((s) => s.pushToast);
  const qc = useQueryClient();
  const [reconciling, setReconciling] = useState<Payment | null>(null);

  const reconcile = useMutation({
    mutationFn: (p: Payment) => api.post(`/api/v1/admin/finance/customer-payments/${p.id}/reconcile-cod`, {}),
    onSuccess: (_data, p) => {
      pushToast(`${p.orderNumber}: ₹${p.amount.toLocaleString("en-IN")} COD marked collected`, "success");
      qc.invalidateQueries({ queryKey: ["finance-payments"] });
      qc.invalidateQueries({ queryKey: ["finance-summary"] });
      setReconciling(null);
    },
    onError: (e: Error) => pushToast(e.message || "Couldn't reconcile this COD payment", "error"),
  });

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load payments." onRetry={() => refetch()} />;

  const items = data?.items ?? [];
  const counts = data?.counts;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const kpis = [
    { label: "Received today", value: summary ? formatRupees(summary.totalReceivedToday) : "—" },
    { label: "Pending settlements", value: summary ? formatRupees(summary.pendingSettlementsAmount) : "—" },
    { label: "COD pending", value: summary ? formatRupees(summary.pendingCodAmount) : "—" },
    { label: "COD collected", value: summary ? formatRupees(summary.codCollectedAmount ?? 0) : "—" },
    { label: "Failed rate", value: summary ? `${summary.failedPaymentsRatePercent.toFixed(1)}%` : "—" },
    { label: "Failed count", value: summary ? String(summary.failedPaymentsCount) : "—" },
    { label: "Successful", value: summary ? String(summary.successfulPaymentsCount) : "—" },
  ];

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="payments" />

      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {TABS.map((t) => (
            <button key={t.id} type="button" className={styles.tabChip} data-active={t.id === tab} onClick={() => setTab(t.id)}>
              {t.label}
              {counts ? ` (${counts[t.id]})` : ""}
            </button>
          ))}
        </div>
        <input
          className={styles.search}
          placeholder="Search order, customer, phone or gateway ref…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {items.length === 0 ? (
        <EmptyState title="No payments match this filter" />
      ) : (
        <Card className={styles.tableCard}>
          <div className={styles.tableScroll}>
          <table className={styles.table} data-loading={isFetching}>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Order</th>
                <th>Rider</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Gateway Ref</th>
                <th>Date</th>
                <th>Payment</th>
                {canReconcile && <th aria-label="Actions" />}
              </tr>
            </thead>
            <tbody>
              {items.map((p) => {
                const badge = paymentBadge(p);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className={styles.name}>{p.customerName}</div>
                      <div className={styles.email}>{[p.customerPhone, p.customerEmail].filter(Boolean).join(" · ") || "—"}</div>
                    </td>
                    <td>
                      <div className={styles.mono}>{p.orderNumber || "—"}</div>
                      <div className={styles.email}>{ORDER_STATUS_LABEL[p.orderStatus] ?? p.orderStatus}</div>
                    </td>
                    <td>
                      {p.riderName ? (
                        <>
                          <div className={styles.name}>{p.riderName}</div>
                          <div className={styles.email}>{p.riderPhone || "—"}</div>
                        </>
                      ) : (
                        <span className={styles.meta}>Not assigned</span>
                      )}
                    </td>
                    <td>
                      <div className={styles.amount}>₹{p.amount?.toLocaleString("en-IN")}</div>
                      {p.walletAmount > 0 && <div className={styles.email}>Wallet ₹{p.walletAmount.toLocaleString("en-IN")}</div>}
                    </td>
                    <td>{p.methodLabel || METHOD_LABEL[p.methodType] || p.methodType || "—"}</td>
                    <td>
                      <div className={styles.gateway} title={p.gatewayRef || undefined}>{p.gatewayRef || "—"}</div>
                      {p.merchantTxnId && p.merchantTxnId !== p.gatewayRef ? (
                        <div className={styles.email}>{p.merchantTxnId}</div>
                      ) : null}
                      {p.gatewayStatus && <div className={styles.email}>{p.gatewayStatus}</div>}
                    </td>
                    <td className={styles.meta}>
                      {p.createdAt ? new Date(p.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—"}
                    </td>
                    <td>
                      <Badge label={badge.label} tone={badge.tone} />
                      {p.refundStatus && p.refundStatus !== "none" && <div className={styles.email}>Refund: {p.refundStatus}</div>}
                    </td>
                    {canReconcile && (
                      <td>
                        {isReconcilableCod(p) && (
                          <Button size="sm" variant="secondary" onClick={() => setReconciling(p)}>
                            Mark COD reconciled
                          </Button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </Card>
      )}

      {total > PAGE_SIZE && (
        <div className={styles.pager}>
          <button type="button" className={styles.tabChip} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span className={styles.meta}>
            Page {page} of {totalPages} · {total} payments
          </span>
          <button type="button" className={styles.tabChip} disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}

      <ConfirmDialog
        open={reconciling !== null}
        onOpenChange={(open) => { if (!open) setReconciling(null); }}
        title={`Mark ${reconciling?.orderNumber ?? ""} COD reconciled?`}
        description={
          reconciling
            ? `Confirms ₹${reconciling.amount.toLocaleString("en-IN")} cash from ${reconciling.riderName || "the rider"} has reached ${brand.name}. The amount leaves the rider's cash in hand and the payment moves to COD collected.`
            : undefined
        }
        confirmLabel="Mark reconciled"
        isLoading={reconcile.isPending}
        onConfirm={() => reconciling && reconcile.mutate(reconciling)}
      />

      {/* Brand-only section (Sodakku: profit share payouts). Null for Selorg. */}
      {PaymentsExtension ? <PaymentsExtension /> : null}
    </div>
  );
}
