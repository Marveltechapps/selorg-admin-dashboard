import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import styles from "./ReturnsPage.module.css";
import { brand } from "@/brand";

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
  paymentMethod?: string;
  bankDetails?: BankDetails | null;
  provider?: string;
  providerReference?: string;
  providerStatus?: string;
  transactionReference?: string;
  directRefundError?: string;
  bankVerified?: boolean;
  needsBankAccount?: boolean;
  rejectionReason?: string;
  createdAt: string;
  completedAt?: string;
}

type PendingAction = { kind: "approve" | "initiate" | "complete" | "reject"; refund: Refund };

interface RefundSummary {
  total: number;
  pending: number;
  approved: number;
  completed: number;
  rejected: number;
  escalated?: number;
  pendingAmount?: number;
  approvedAmount?: number;
  completedAmount?: number;
  rejectedAmount?: number;
}

const STATUS_BADGE: Record<string, { label: string; tone: Tone }> = {
  pending:   { label: "Pending",   tone: "amber" },
  approved:  { label: "Approved",  tone: "blue" },
  completed: { label: "Refunded",  tone: "green" },
  rejected:  { label: "Rejected",  tone: "red" },
  escalated: { label: "Escalated", tone: "red" },
  processed: { label: "Refunded",  tone: "green" },
};

const METHOD_LABEL: Record<string, string> = {
  wallet: brand.walletName,
  bank_transfer: "Bank transfer",
  original_payment: "Original payment",
  manual: "Manual",
};

const PAYMENT_LABEL: Record<string, string> = {
  upi: "UPI",
  card: "Card",
  cash: "COD",
  wallet: "Wallet",
  digital: "Online",
};

const CHANNEL_LABEL: Record<string, string> = {
  customer_support: "Support",
  self_service:     "Self-service",
  ops_adjustment:   "Ops",
  auto_missing_item:"Auto",
};

const TABS = ["All", "Pending", "Approved", "Refunded", "Rejected"] as const;
const TAB_STATUS: Record<(typeof TABS)[number], string | null> = {
  All: null,
  Pending: "pending",
  Approved: "approved",
  Refunded: "completed",
  Rejected: "rejected",
};

function useRefunds() {
  return useQuery({
    queryKey: ["finance-refunds"],
    queryFn: async () => {
      const res = await api.get<{ items?: Refund[] } | Refund[]>("/api/v1/admin/finance/refunds/queue?status=all&limit=500");
      const items: Refund[] = Array.isArray(res) ? res : (res as { items?: Refund[] }).items ?? [];
      return items.map(r => ({ ...r, id: r.id || String(r._id) }));
    },
  });
}

function useSummary() {
  return useQuery({
    queryKey: ["finance-refunds-summary"],
    queryFn: () => api.get<RefundSummary>("/api/v1/admin/finance/refunds/summary"),
  });
}

const rupees = (n: number) => `₹${(n || 0).toLocaleString("en-IN")}`;

/** Wallet credits, bank transfers, and Worldline refunds are sent by the platform. A captured payment id is not a sent refund. */
const isDirectPayout = (r: Refund) =>
  r.refundMethod === "wallet" || r.refundMethod === "bank_transfer" || r.refundMethod === "original_payment";

export function ReturnsPage() {
  const { data: refunds, isLoading, isError, refetch } = useRefunds();
  const { data: summary } = useSummary();
  const [tab, setTab] = useState<typeof TABS[number]>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [reference, setReference] = useState("");
  const [holder, setHolder] = useState("");
  const [account, setAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [bankName, setBankName] = useState("");
  const pushToast = useUiStore(s => s.pushToast);
  const { can } = usePermission();
  const canRefund = can("returns", "refund") || can("payments", "refund");
  const canApprove = can("returns", "approve") || can("payments", "approve");
  const canReject = can("returns", "reject") || can("payments", "reject");
  const qc = useQueryClient();

  const act = useMutation({
    mutationFn: ({ kind, refund }: PendingAction) => {
      const base = `/api/v1/admin/finance/refunds/${refund.id}`;
      if (kind === "approve") return api.post(`${base}/approve`, {});
      if (kind === "initiate") return api.post(`${base}/initiate`, {});
      if (kind === "complete") return api.post(`${base}/mark-completed`, { reference: reference.trim() });
      return api.post(`${base}/reject`, { reason: rejectReason.trim() });
    },
    onSuccess: (_data, { kind, refund }) => {
      const label = refund.orderNumber || "Refund";
      const message = {
        approve: `${label} refund approved`,
        initiate: refund.refundMethod === "wallet"
          ? `${rupees(refund.amount)} credited to ${refund.customerName}'s ${brand.walletName}`
          : refund.refundMethod === "bank_transfer"
            ? `${label}: bank transfer queued. Record the UTR after it is sent.`
            : `${label}: Worldline is refunding the original payment`,
        complete: `${label} marked refunded`,
        reject: `${label} refund rejected`,
      }[kind];
      pushToast(message, "success");
      qc.invalidateQueries({ queryKey: ["finance-refunds"] });
      qc.invalidateQueries({ queryKey: ["finance-refunds-summary"] });
      setPending(null);
      setRejectReason("");
      setReference("");
    },
    onError: (e: Error) => pushToast(e.message || "Couldn't update the refund", "error"),
  });

  const verifyBank = useMutation({
    mutationFn: (refund: Refund) => api.post(`/api/v1/admin/finance/refunds/${refund.id}/bank-account`, {
      accountHolder: holder.trim(),
      accountNumber: account.trim(),
      ifsc: ifsc.trim().toUpperCase(),
      bankName: bankName.trim(),
    }),
    onSuccess: () => {
      pushToast("Bank account verified. The transfer has not been sent.", "success");
      setHolder("");
      setAccount("");
      setIfsc("");
      setBankName("");
      qc.invalidateQueries({ queryKey: ["finance-refunds"] });
    },
    onError: (e: Error) => pushToast(e.message || "Couldn't verify the bank account", "error"),
  });

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load refunds." onRetry={() => refetch()} />;

  const all = refunds ?? [];
  const status = TAB_STATUS[tab];
  const filtered = status ? all.filter((r) => r.status === status) : all;
  const selected = filtered.find((r) => r.id === selectedId) ?? null;
  const count = (s: string) => all.filter((r) => r.status === s).length;
  const sum = (s: string) => all.filter((r) => r.status === s).reduce((acc, r) => acc + (r.amount || 0), 0);

  const statusCount = (status: string) => {
    if (summary) {
      if (status === "pending") return summary.pending;
      if (status === "approved") return summary.approved;
      if (status === "completed") return summary.completed;
      if (status === "rejected") return summary.rejected;
    }
    return count(status);
  };

  const kpis = [
    { label: "Total refunds", value: String(summary?.total ?? all.length) },
    { label: "Pending",       value: String(summary?.pending ?? count("pending")), color: "var(--amber-tx)" },
    { label: "Approved",      value: String(summary?.approved ?? count("approved")) },
    { label: "Refunded",      value: String(summary?.completed ?? count("completed")), color: "var(--brand)" },
    { label: "Rejected",      value: String(summary?.rejected ?? count("rejected")), color: "var(--red-tx)" },
    { label: "Pending value", value: rupees(summary?.pendingAmount ?? sum("pending")) },
    { label: "Refunded amount", value: rupees(summary?.completedAmount ?? sum("completed")), color: "var(--brand)" },
    { label: "Rejected amount", value: rupees(summary?.rejectedAmount ?? sum("rejected")), color: "var(--red-tx)" },
  ];

  const confirmCopy = pending && pending.kind !== "reject" && pending.kind !== "complete"
    ? pending.kind === "approve"
      ? { title: `Approve ${rupees(pending.refund.amount)} refund?`, description: `${pending.refund.customerName} is notified that the refund for ${pending.refund.orderNumber} is approved.`, confirm: "Approve" }
      : pending.refund.refundMethod === "wallet"
        ? { title: `Credit ${rupees(pending.refund.amount)} to ${brand.walletName}?`, description: `The money is added to ${pending.refund.customerName}'s wallet immediately and they are notified.`, confirm: "Credit wallet" }
        : pending.refund.refundMethod === "bank_transfer"
          ? { title: `Queue ${rupees(pending.refund.amount)} bank transfer?`, description: `This does not send money. Finance still records the UTR after the transfer to the verified account.`, confirm: "Queue transfer" }
          : { title: `Refund ${rupees(pending.refund.amount)} via Worldline?`, description: `Worldline sends the money back to the UPI, card, or net-banking payment ${pending.refund.customerName} used.`, confirm: "Refund" }
    : null;

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="returns" />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
            {TAB_STATUS[t] && <span className={styles.tabCount}>{statusCount(TAB_STATUS[t]!)}</span>}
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
                  onClick={() => setSelectedId(r.id)}
                >
                  <div className={styles.queueTop}>
                    <span className={styles.queueId}>{r.orderNumber || r.id}</span>
                    <Badge label={badge.label} tone={badge.tone} />
                  </div>
                  <div className={styles.queueCustomer}>{r.customerName}</div>
                  <div className={styles.queueReason}>{r.reason}</div>
                  <div className={styles.queueMeta}>
                    ₹{r.amount?.toLocaleString("en-IN")} · {METHOD_LABEL[r.refundMethod || ""] ?? CHANNEL_LABEL[r.channel] ?? r.channel}{PAYMENT_LABEL[r.paymentMethod || ""] ? ` · Paid ${PAYMENT_LABEL[r.paymentMethod || ""]}` : ""} · {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN") : "—"}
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
                  ["Email",     selected.customerEmail || "—"],
                  ["Phone",     selected.customerPhone || "—"],
                  ["Order",     selected.orderNumber || "—"],
                  ["Amount",    `₹${selected.amount?.toLocaleString("en-IN")}`],
                  ["Paid with", PAYMENT_LABEL[selected.paymentMethod || ""] ?? "—"],
                  ["Refund to", METHOD_LABEL[selected.refundMethod || ""] ?? "—"],
                  ["Bank provider", selected.provider === "worldline" ? "Worldline" : selected.provider || "—"],
                  ["Transaction reference", selected.transactionReference || "—"],
                  ...(selected.directRefundError ? [["Direct refund", selected.directRefundError]] : []),
                  ["Bank verified", selected.bankVerified ? "Yes" : "No"],
                  ["Channel",   CHANNEL_LABEL[selected.channel] ?? selected.channel],
                  ["Requested", selected.createdAt ? new Date(selected.createdAt).toLocaleString("en-IN") : "—"],
                  ["Refunded", selected.completedAt ? new Date(selected.completedAt).toLocaleString("en-IN") : "—"],
                  ...(selected.status === "rejected" ? [["Rejection reason", selected.rejectionReason || "—"]] : []),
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

              {canRefund && (selected.status === "pending" || selected.status === "approved") && (selected.needsBankAccount || selected.directRefundError || selected.refundMethod === "bank_transfer") && !selected.bankVerified ? (
                <div className={styles.fields}>
                  <label className={styles.formLabel}>Account holder
                    <input className={styles.formInput} value={holder} onChange={(e) => setHolder(e.target.value)} />
                  </label>
                  <label className={styles.formLabel}>Account number
                    <input className={styles.formInput} value={account} onChange={(e) => setAccount(e.target.value)} />
                  </label>
                  <label className={styles.formLabel}>IFSC
                    <input className={styles.formInput} value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} />
                  </label>
                  <label className={styles.formLabel}>Bank name
                    <input className={styles.formInput} value={bankName} onChange={(e) => setBankName(e.target.value)} />
                  </label>
                  <Button size="sm" disabled={verifyBank.isPending} onClick={() => verifyBank.mutate(selected)}>
                    Verify bank account
                  </Button>
                </div>
              ) : null}

              {(selected.status === "pending" || selected.status === "approved") && (
                <div className={styles.actions}>
                  {selected.status === "pending" && canApprove ? (
                    <Button size="sm" variant="primary" disabled={act.isPending} onClick={() => setPending({ kind: "approve", refund: selected })}>
                      Approve refund
                    </Button>
                  ) : null}
                  {canRefund && isDirectPayout(selected) && !selected.transactionReference ? (
                    <Button size="sm" variant={selected.status === "approved" ? "primary" : "secondary"} disabled={act.isPending} onClick={() => setPending({ kind: "initiate", refund: selected })}>
                      {selected.refundMethod === "wallet" ? "Process refund to wallet" : selected.refundMethod === "bank_transfer" ? "Queue bank transfer" : "Process refund via Worldline"}
                    </Button>
                  ) : null}
                  {canRefund && selected.status === "approved" && (!isDirectPayout(selected) || selected.transactionReference) ? (
                    <Button size="sm" variant="primary" disabled={act.isPending} onClick={() => setPending({ kind: "complete", refund: selected })}>
                      {selected.refundMethod === "bank_transfer" ? "Mark bank transfer sent" : "Mark refunded"}
                    </Button>
                  ) : null}
                  {canReject && !selected.transactionReference ? (
                    <Button size="sm" disabled={act.isPending} onClick={() => setPending({ kind: "reject", refund: selected })}>
                      Reject
                    </Button>
                  ) : null}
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

      <ConfirmDialog
        open={confirmCopy !== null}
        onOpenChange={(open) => { if (!open) setPending(null); }}
        title={confirmCopy?.title ?? ""}
        description={confirmCopy?.description}
        confirmLabel={confirmCopy?.confirm}
        isLoading={act.isPending}
        onConfirm={() => pending && act.mutate(pending)}
      />

      <ConfirmDialog
        open={pending?.kind === "reject"}
        onOpenChange={(open) => { if (!open) { setPending(null); setRejectReason(""); } }}
        title={`Reject ${pending?.refund.orderNumber || ""} refund?`}
        description="The customer is notified with this reason."
        confirmLabel="Reject refund"
        tone="danger"
        isLoading={act.isPending}
        onConfirm={() => {
          if (!rejectReason.trim()) { pushToast("Add a reason for rejecting", "error"); return; }
          if (pending) act.mutate(pending);
        }}
      >
        <label className={styles.formLabel}>
          Reason *
          <textarea
            className={styles.formInput}
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Item was delivered intact as per delivery photo"
          />
        </label>
      </ConfirmDialog>

      <ConfirmDialog
        open={pending?.kind === "complete"}
        onOpenChange={(open) => { if (!open) { setPending(null); setReference(""); } }}
        title={`Mark ${rupees(pending?.refund.amount ?? 0)} refunded?`}
        description="The customer is notified that the money has been sent."
        confirmLabel="Mark refunded"
        isLoading={act.isPending}
        onConfirm={() => {
          if (!pending?.refund.transactionReference && !reference.trim()) { pushToast("Enter the transaction reference", "error"); return; }
          if (pending) act.mutate(pending);
        }}
      >
        {pending?.refund.transactionReference ? (
          <div className={styles.formLabel}>Transaction reference: {pending.refund.transactionReference}</div>
        ) : (
          <label className={styles.formLabel}>
            Transaction reference *
            <input
              className={styles.formInput}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="UTR / gateway refund ID"
            />
          </label>
        )}
      </ConfirmDialog>
    </div>
  );
}
