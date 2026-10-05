import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import type { Tone } from "@/types/common";
import styles from "./ReturnsPage.module.css";

interface BankDetails {
  accountHolder?: string;
  accountNumber?: string;
  ifsc?: string;
  bankName?: string;
}

interface Refund {
  id: string;
  _id?: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  reason: string;
  amount: number;
  status: string;
  channel: string;
  refundMethod?: string;
  bankDetails?: BankDetails | null;
  provider?: string;
  providerReference?: string;
  providerStatus?: string;
  createdAt: string;
  completedAt?: string;
}

interface RefundSummary { total: number; pending: number; approved: number; completed: number; rejected: number; }

const STATUS_BADGE: Record<string, { label: string; tone: Tone }> = {
  pending:   { label: "Pending",   tone: "amber" },
  approved:  { label: "Approved",  tone: "blue" },
  completed: { label: "Completed", tone: "green" },
  rejected:  { label: "Rejected",  tone: "red" },
  escalated: { label: "Escalated", tone: "red" },
  processed: { label: "Processed", tone: "green" },
};

const METHOD_LABEL: Record<string, string> = {
  wallet: "Selorg Wallet",
  bank_transfer: "Bank transfer",
  original_payment: "Original payment",
  manual: "Manual",
};

const CHANNEL_LABEL: Record<string, string> = {
  customer_support: "Support",
  self_service:     "Self-service",
  ops_adjustment:   "Ops",
  auto_missing_item:"Auto",
};

const TABS = ["All", "Pending", "Approved", "Completed", "Rejected"] as const;

function useRefunds() {
  return useQuery({
    queryKey: ["finance-refunds"],
    queryFn: async () => {
      try {
        const res = await api.get<{ items?: Refund[] } | Refund[]>("/api/v1/admin/finance/refunds/queue?status=all&limit=100");
        const items: Refund[] = Array.isArray(res) ? res : (res as { items?: Refund[] }).items ?? [];
        return items.map(r => ({ ...r, id: r.id || String(r._id) }));
      } catch { return [] as Refund[]; }
    },
  });
}

function useSummary() {
  return useQuery({
    queryKey: ["finance-refunds-summary"],
    queryFn: async () => {
      try { return await api.get<RefundSummary>("/api/v1/admin/finance/refunds/summary"); }
      catch { return null; }
    },
  });
}

export function ReturnsPage() {
  const { data: refunds, isLoading, isError, refetch } = useRefunds();
  const { data: summary } = useSummary();
  const [tab, setTab] = useState<typeof TABS[number]>("All");
  const [selected, setSelected] = useState<Refund | null>(null);
  const pushToast = useUiStore(s => s.pushToast);
  const { can } = usePermission();
  const canRefund = can("returns", "refund") || can("payments", "refund");
  const canApprove = can("returns", "approve") || can("payments", "approve");
  const canReject = can("returns", "reject") || can("payments", "reject");
  const qc = useQueryClient();

  const approve = useMutation({
    mutationFn: (id: string) => api.post(`/api/v1/admin/finance/refunds/${id}/approve`, { approvedBy: "Admin" }),
    onSuccess: () => { pushToast("Refund approved", "success"); qc.invalidateQueries({ queryKey: ["finance-refunds"] }); setSelected(null); },
    onError: () => pushToast("Couldn't approve refund", "error"),
  });

  const reject = useMutation({
    mutationFn: (id: string) => api.post(`/api/v1/admin/finance/refunds/${id}/reject`, { rejectedBy: "Admin", reason: "Rejected by admin" }),
    onSuccess: () => { pushToast("Refund rejected", "success"); qc.invalidateQueries({ queryKey: ["finance-refunds"] }); setSelected(null); },
    onError: () => pushToast("Couldn't reject refund", "error"),
  });

  const complete = useMutation({
    mutationFn: (id: string) => api.post(`/api/v1/admin/finance/refunds/${id}/mark-completed`, {}),
    onSuccess: () => { pushToast("Refund marked sent", "success"); qc.invalidateQueries({ queryKey: ["finance-refunds"] }); qc.invalidateQueries({ queryKey: ["finance-refunds-summary"] }); setSelected(null); },
    onError: () => pushToast("Couldn't update refund", "error"),
  });

  const initiate = useMutation({
    mutationFn: (id: string) => api.post(`/api/v1/admin/finance/refunds/${id}/initiate`, {}),
    onSuccess: (_data, id) => {
      const current = (refunds ?? []).find((row) => row.id === id);
      pushToast(
        current?.refundMethod === "wallet" ? "Selorg Wallet credited" : "Worldline is refunding the customer's bank",
        "success",
      );
      qc.invalidateQueries({ queryKey: ["finance-refunds"] });
      qc.invalidateQueries({ queryKey: ["finance-refunds-summary"] });
      setSelected(null);
    },
    onError: (error: Error) => pushToast(error.message || "Couldn't start the refund", "error"),
  });

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load refunds." onRetry={() => refetch()} />;

  const filtered = (refunds ?? []).filter((r) =>
    tab === "All" ? true : r.status.toLowerCase() === tab.toLowerCase()
  );

  const kpis = [
    { label: "Total refunds", value: String(summary?.total ?? (refunds ?? []).length) },
    { label: "Pending",       value: String(summary?.pending ?? (refunds ?? []).filter(r => r.status === "pending").length), color: "var(--amber-tx)" },
    { label: "Approved",      value: String(summary?.approved ?? (refunds ?? []).filter(r => r.status === "approved").length) },
    { label: "Completed",     value: String(summary?.completed ?? (refunds ?? []).filter(r => r.status === "completed").length), color: "var(--brand)" },
    { label: "Rejected",      value: String(summary?.rejected ?? (refunds ?? []).filter(r => r.status === "rejected").length), color: "var(--red-tx)" },
    { label: "Pending value", value: `₹${(refunds ?? []).filter(r => r.status === "pending").reduce((s, r) => s + (r.amount || 0), 0).toLocaleString("en-IN")}` },
  ];

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="returns" />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
            {t !== "All" && <span className={styles.tabCount}>{(refunds ?? []).filter(r => r.status.toLowerCase() === t.toLowerCase()).length}</span>}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No ${tab.toLowerCase()} refunds`} />
      ) : (
        <div className={styles.board}>
          <Card className={styles.queue}>
            {filtered.map((r) => {
              const badge = STATUS_BADGE[r.status] ?? { label: r.status, tone: "grey" as Tone };
              return (
                <button
                  key={r.id}
                  type="button"
                  className={styles.queueRow}
                  data-selected={selected?.id === r.id}
                  onClick={() => setSelected(r)}
                >
                  <div className={styles.queueTop}>
                    <span className={styles.queueId}>{r.orderNumber || r.id}</span>
                    <Badge label={badge.label} tone={badge.tone} />
                  </div>
                  <div className={styles.queueCustomer}>{r.customerName}</div>
                  <div className={styles.queueReason}>{r.reason}</div>
                  <div className={styles.queueMeta}>
                    ₹{r.amount?.toLocaleString("en-IN")} · {METHOD_LABEL[r.refundMethod || ""] ?? CHANNEL_LABEL[r.channel] ?? r.channel} · {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN") : "—"}
                  </div>
                </button>
              );
            })}
          </Card>

          {selected ? (
            <Card className={styles.detail}>
              <div className={styles.detailHeader}>
                <div>
                  <div className={styles.detailTitle}>{selected.reason}</div>
                  <div className={styles.detailMeta}>{selected.orderNumber} · {selected.customerName}</div>
                </div>
                <Badge label={STATUS_BADGE[selected.status]?.label ?? selected.status} tone={STATUS_BADGE[selected.status]?.tone ?? "grey"} />
              </div>

              <div className={styles.fields}>
                {[
                  ["Customer",  selected.customerName],
                  ["Email",     selected.customerEmail],
                  ["Phone",     selected.customerPhone || "—"],
                  ["Order",     selected.orderNumber || "—"],
                  ["Amount",    `₹${selected.amount?.toLocaleString("en-IN")}`],
                  ["Refund to", METHOD_LABEL[selected.refundMethod || ""] ?? "—"],
                  ["Bank provider", selected.provider === "worldline" ? "Worldline" : selected.provider || "—"],
                  ["Provider reference", selected.providerReference || "—"],
                  ["Channel",   CHANNEL_LABEL[selected.channel] ?? selected.channel],
                  ["Requested", selected.createdAt ? new Date(selected.createdAt).toLocaleString("en-IN") : "—"],
                  ["Completed", selected.completedAt ? new Date(selected.completedAt).toLocaleString("en-IN") : "—"],
                ].map(([label, val]) => (
                  <div key={label} className={styles.field}>
                    <span className={styles.fieldLabel}>{label}</span>
                    <span className={styles.fieldValue}>{val}</span>
                  </div>
                ))}
              </div>

              {selected.refundMethod === "bank_transfer" && selected.bankDetails ? (
                <div className={styles.fields}>
                  {[
                    ["Account holder", selected.bankDetails.accountHolder || "—"],
                    ["Account number", selected.bankDetails.accountNumber || "—"],
                    ["IFSC", selected.bankDetails.ifsc || "—"],
                    ["Bank", selected.bankDetails.bankName || "—"],
                  ].map(([label, val]) => (
                    <div key={label} className={styles.field}>
                      <span className={styles.fieldLabel}>{label}</span>
                      <span className={styles.fieldValue}>{val}</span>
                    </div>
                  ))}
                </div>
              ) : null}

              {(canRefund || canReject) && selected.status === "pending" && (selected.refundMethod === "wallet" || selected.refundMethod === "bank_transfer") && (
                <div className={styles.actions}>
                  {canRefund ? (
                    <Button size="sm" variant="primary" isLoading={initiate.isPending} onClick={() => initiate.mutate(selected.id)}>
                      {selected.refundMethod === "wallet" ? "Credit Selorg wallet" : "Refund via Worldline"}
                    </Button>
                  ) : null}
                  {canReject ? (
                    <Button size="sm" isLoading={reject.isPending} onClick={() => reject.mutate(selected.id)}>
                      Reject
                    </Button>
                  ) : null}
                </div>
              )}
              {(canApprove || canReject) && selected.status === "pending" && selected.refundMethod !== "wallet" && selected.refundMethod !== "bank_transfer" && (
                <div className={styles.actions}>
                  {canApprove ? (
                    <Button size="sm" variant="primary" isLoading={approve.isPending} onClick={() => approve.mutate(selected.id)}>
                      Approve refund
                    </Button>
                  ) : null}
                  {canReject ? (
                    <Button size="sm" isLoading={reject.isPending} onClick={() => reject.mutate(selected.id)}>
                      Reject
                    </Button>
                  ) : null}
                </div>
              )}
              {canRefund && selected.status === "approved" && (
                <div className={styles.actions}>
                  <Button size="sm" variant="primary" isLoading={complete.isPending} onClick={() => complete.mutate(selected.id)}>
                    {selected.refundMethod === "bank_transfer" ? "Mark bank transfer sent" : "Mark completed"}
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <Card className={styles.detail}>
              <EmptyState title="Select a refund" description="Pick a refund from the queue to review it." />
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
