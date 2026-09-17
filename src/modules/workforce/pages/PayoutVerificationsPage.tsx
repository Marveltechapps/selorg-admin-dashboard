import { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { usePayoutVerifications, useReviewPayoutMethod } from "@/modules/workforce/hooks/usePayoutVerifications";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { PayoutMethodStatus, PayoutVerification } from "@/types/payout";
import type { Tone } from "@/types/common";
import styles from "./PayoutVerificationsPage.module.css";

const MODULE_ID = "payout-kyc" as const;

const TABS: Array<{ label: string; status: PayoutMethodStatus | "all" }> = [
  { label: "Pending", status: "pending" },
  { label: "Verified", status: "verified" },
  { label: "Rejected", status: "rejected" },
  { label: "All", status: "all" },
];

const STATUS_BADGE: Record<PayoutMethodStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "amber" },
  verified: { label: "Verified", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
};

const KIND_LABEL: Record<PayoutVerification["kind"], string> = {
  bank: "Bank account",
  upi: "UPI",
};

function rowKey(item: PayoutVerification): string {
  return `${item.kind}:${item.id}`;
}

function submittedLabel(iso: string | null): string {
  if (!iso) return "Submission date unknown";
  const submitted = new Date(iso);
  const days = Math.floor((Date.now() - submitted.getTime()) / 86_400_000);
  const date = submitted.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  if (days <= 0) return `Submitted today · ${date}`;
  if (days === 1) return `Submitted yesterday · ${date}`;
  return `Submitted ${days} days ago · ${date}`;
}

export function PayoutVerificationsPage() {
  const { data, isLoading, isError, refetch } = usePayoutVerifications();
  const review = useReviewPayoutMethod();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const [tab, setTab] = useState<PayoutMethodStatus | "all">("pending");
  const [search, setSearch] = useState("");
  const [reasonFor, setReasonFor] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const items = useMemo(() => data?.items ?? [], [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (tab !== "all" && item.status !== tab) return false;
      if (!q) return true;
      return `${item.pickerName ?? ""} ${item.pickerPhone ?? ""} ${item.label ?? ""}`.toLowerCase().includes(q);
    });
  }, [items, search, tab]);

  const kpis = useMemo(
    () => [
      { label: "Pending review", value: String(items.filter((i) => i.status === "pending").length) },
      { label: "Verified", value: String(items.filter((i) => i.status === "verified").length) },
      { label: "Rejected", value: String(items.filter((i) => i.status === "rejected").length) },
      { label: "Total methods", value: String(items.length) },
    ],
    [items]
  );

  if (isLoading) return <CardSkeleton />;
  if (isError || !data) return <ErrorState message="Couldn't load payout verifications." onRetry={() => refetch()} />;

  const canApprove = can(MODULE_ID, "approve");

  function closeReason() {
    setReasonFor(null);
    setReason("");
  }

  function submit(item: PayoutVerification, decision: Exclude<PayoutMethodStatus, "pending">, rejectionReason?: string) {
    setBusyKey(rowKey(item));
    review.mutate(
      { item, decision, ...(rejectionReason ? { rejectionReason } : {}) },
      {
        onSuccess: () => {
          const who = item.pickerName ?? "Picker";
          pushToast(
            decision === "verified"
              ? `${who} — ${KIND_LABEL[item.kind].toLowerCase()} verified`
              : `${who} — ${KIND_LABEL[item.kind].toLowerCase()} rejected`,
            decision === "verified" ? "success" : "warning"
          );
          closeReason();
          setBusyKey(null);
        },
        onError: (err) => {
          pushToast(err instanceof Error ? err.message : "Couldn't record the decision", "error");
          setBusyKey(null);
        },
      }
    );
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId={MODULE_ID} />

      <Card className={styles.noticeCard}>
        <div className={styles.noticeTitle}>Manual review required</div>
        <p className={styles.noticeBody}>
          Pickers see a <strong>Pending</strong> badge on their Payouts screen until a method is verified here. There is
          no automatic penny-drop check — confirm the account holder name against the picker&apos;s approved KYC
          documents before verifying.
        </p>
      </Card>

      <div className={styles.controls}>
        <div className={styles.tabs}>
          {TABS.map((t) => {
            const count = t.status === "all" ? items.length : items.filter((i) => i.status === t.status).length;
            return (
              <button
                key={t.label}
                type="button"
                className={styles.tabChip}
                data-active={t.status === tab}
                onClick={() => setTab(t.status)}
              >
                {t.label} ({count})
              </button>
            );
          })}
        </div>
        <input
          className={styles.search}
          placeholder="Search by picker, phone or account"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nothing to review"
          description={
            tab === "pending"
              ? "Every submitted bank account and UPI ID has been reviewed."
              : "No payout methods match this filter."
          }
        />
      ) : (
        <div className={styles.list}>
          {filtered.map((item) => {
            const key = rowKey(item);
            const badge = STATUS_BADGE[item.status];
            const isBusy = review.isPending && busyKey === key;
            return (
              <Card key={key} className={styles.row}>
                <div className={styles.rowHead}>
                  <div className={styles.identity}>
                    <span className={styles.picker}>{item.pickerName ?? "Unnamed picker"}</span>
                    <span className={styles.phone}>{item.pickerPhone ?? "No phone on file"}</span>
                  </div>
                  <div className={styles.badges}>
                    <Badge label={KIND_LABEL[item.kind]} tone="blue" />
                    <Badge label={badge.label} tone={badge.tone} />
                  </div>
                </div>

                <div className={styles.fieldGrid}>
                  {item.fields.map((f) => (
                    <div key={f.label} className={styles.field}>
                      <span className={styles.fieldValue}>{f.value}</span>
                      <span className={styles.fieldLabel}>{f.label}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.meta}>{submittedLabel(item.submittedAt)}</div>
                {item.status === "rejected" && item.rejectionReason ? (
                  <div className={styles.rejection}>Rejected: {item.rejectionReason}</div>
                ) : null}

                {canApprove && item.status !== "verified" ? (
                  reasonFor === key ? (
                    <div className={styles.reasonBox}>
                      <textarea
                        className={styles.reasonInput}
                        rows={2}
                        autoFocus
                        placeholder="Why is this being rejected? The picker sees this message in the app."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                      />
                      <div className={styles.reasonActions}>
                        <Button
                          size="sm"
                          variant="danger"
                          isLoading={isBusy}
                          disabled={!reason.trim()}
                          onClick={() => submit(item, "rejected", reason.trim())}
                        >
                          Confirm rejection
                        </Button>
                        <Button size="sm" variant="ghost" onClick={closeReason}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.actionsRow}>
                      <Button size="sm" variant="primary" isLoading={isBusy} onClick={() => submit(item, "verified")}>
                        <CheckCircle2 size={13} /> Verify
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setReasonFor(key);
                          setReason("");
                        }}
                      >
                        <XCircle size={13} /> Reject
                      </Button>
                    </div>
                  )
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
