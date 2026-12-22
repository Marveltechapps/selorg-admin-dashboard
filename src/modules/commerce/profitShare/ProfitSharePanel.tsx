/**
 * Sodakku only: profit share settings and payouts, shown on Payments & Finance.
 * Reached through the `@active-brand-extensions` alias, so the Selorg build never
 * includes this file.
 */
import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { FieldLabel, Input } from "@/components/ui/Input";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import type { Tone } from "@/types/common";
import table from "../pages/PaymentsPage.module.css";
import styles from "./ProfitSharePanel.module.css";
import { payoutText, percentError, rupees, type PayoutAccount } from "./profitShare.utils";

const BASE = "/api/v1/admin/finance/profit-share";
const PAGE_SIZE = 25;

export type ShareStatus = "earned" | "paid" | "reversed" | "recovery_due";

interface Settings {
  enabled: boolean;
  percent: number;
  minPercent: number;
  maxPercent: number;
  updatedBy: string;
  updatedAt: string | null;
}

interface Summary {
  payableAmount: number;
  payableCount: number;
  paidAmount: number;
  paidCount: number;
  reversedCount: number;
  recoveryDueAmount: number;
  recoveryDueCount: number;
  ordersWithMissingCost: number;
}

export interface ShareRow {
  id: string;
  orderId: string;
  orderNumber: string;
  status: ShareStatus;
  percent: number;
  profit: number;
  refundedAmount: number;
  shareAmount: number;
  paidAmount: number;
  missingCostLines: number;
  earnedAt: string | null;
  paidAt: string | null;
  paidBy: string;
  paymentReference: string;
  payoutDestination: string;
  payoutAccount: PayoutAccount | null;
  reversalReason: string;
}

const STATUS: Record<ShareStatus, { label: string; tone: Tone }> = {
  earned: { label: "To pay", tone: "amber" },
  paid: { label: "Paid", tone: "green" },
  reversed: { label: "Reversed", tone: "grey" },
  recovery_due: { label: "Over-paid", tone: "red" },
};

const TABS: Array<{ id: ShareStatus | "all"; label: string }> = [
  { id: "earned", label: "To pay" },
  { id: "paid", label: "Paid" },
  { id: "recovery_due", label: "Over-paid" },
  { id: "reversed", label: "Reversed" },
  { id: "all", label: "All" },
];

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—";

function SettingsCard({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["profit-share-settings"],
    queryFn: () => api.get<Settings>(`${BASE}/settings`),
  });
  const [percent, setPercent] = useState("");
  const [enabled, setEnabled] = useState(true);
  useEffect(() => {
    if (data) {
      setPercent(String(data.percent));
      setEnabled(data.enabled);
    }
  }, [data]);

  const save = useMutation({
    mutationFn: () => api.put<Settings>(`${BASE}/settings`, { percent: Number(percent), enabled }),
    onSuccess: (s) => {
      pushToast(`Profit share set to ${s.percent}%${s.enabled ? "" : " (switched off)"}`, "success");
      qc.invalidateQueries({ queryKey: ["profit-share-settings"] });
    },
    onError: (e: Error) => pushToast(e.message || "Couldn't save profit share settings", "error"),
  });

  if (isLoading) return <Card className={styles.settings}>Loading profit share settings…</Card>;
  if (isError || !data) return <ErrorState message="Couldn't load profit share settings." onRetry={() => refetch()} />;

  const error = percentError(percent, data.minPercent, data.maxPercent);
  const dirty = Number(percent) !== data.percent || enabled !== data.enabled;

  return (
    <Card className={styles.settings}>
      <div className={styles.settingsText}>
        <div className={styles.title}>Customer profit share</div>
        <div className={table.meta}>
          Customers earn this percent of the profit on each delivered order (sale price excluding GST, minus cost price).
          A new percent applies to orders delivered after you save it.
          {data.updatedAt ? ` Last changed ${when(data.updatedAt)}${data.updatedBy ? ` by ${data.updatedBy}` : ""}.` : ""}
        </div>
      </div>
      <div className={styles.settingsForm}>
        <label className={styles.field}>
          <FieldLabel>Percent of profit</FieldLabel>
          <Input
            type="number"
            inputMode="decimal"
            min={data.minPercent}
            max={data.maxPercent}
            step="0.5"
            value={percent}
            disabled={!canEdit}
            error={percent !== String(data.percent) ? error : ""}
            onChange={(e) => setPercent(e.target.value)}
            aria-label="Profit share percent"
          />
        </label>
        <label className={styles.toggle}>
          <input type="checkbox" checked={enabled} disabled={!canEdit} onChange={(e) => setEnabled(e.target.checked)} />
          Profit sharing on
        </label>
        {canEdit && (
          <Button variant="primary" disabled={!dirty || Boolean(error)} isLoading={save.isPending} onClick={() => save.mutate()}>
            Save
          </Button>
        )}
      </div>
    </Card>
  );
}

export function ProfitSharePanel() {
  const { can } = usePermission();
  const canPay = can("payments", "create");
  const canEdit = can("payments", "edit");
  const qc = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const [tab, setTab] = useState<ShareStatus | "all">("earned");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [paying, setPaying] = useState<ShareRow[] | null>(null);
  const [reference, setReference] = useState("");

  useEffect(() => {
    setPage(1);
    setSelected(new Set());
  }, [tab, search]);

  const summary = useQuery({
    queryKey: ["profit-share-summary"],
    queryFn: () => api.get<Summary>(`${BASE}/summary`),
    refetchInterval: 60_000,
  });
  const shares = useQuery({
    queryKey: ["profit-share-shares", tab, search, page],
    queryFn: () =>
      api.getPaged<ShareRow[]>(`${BASE}/shares`, {
        status: tab === "all" ? undefined : tab,
        search: search.trim() || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["profit-share-summary"] });
    qc.invalidateQueries({ queryKey: ["profit-share-shares"] });
  };

  const sync = useMutation({
    mutationFn: () => api.post<Record<string, number>>(`${BASE}/sync`, {}),
    onSuccess: (r) => {
      pushToast(`Synced: ${r.created ?? 0} new, ${r.updated ?? 0} updated, ${r.reversed ?? 0} reversed`, "success");
      refresh();
    },
    onError: (e: Error) => pushToast(e.message || "Sync failed", "error"),
  });

  const markPaid = useMutation({
    mutationFn: (rows: ShareRow[]) =>
      api.post<{ paid: number; results: Array<{ id: string; ok: boolean; reason?: string }> }>(`${BASE}/shares/mark-paid`, {
        ids: rows.map((r) => r.id),
        paymentReference: reference.trim(),
      }),
    onSuccess: (r) => {
      const failed = r.results.filter((x) => !x.ok);
      pushToast(
        failed.length ? `${r.paid} marked paid, ${failed.length} skipped (${[...new Set(failed.map((f) => f.reason))].join(", ")})` : `${r.paid} marked paid`,
        failed.length ? "error" : "success",
      );
      setPaying(null);
      setReference("");
      setSelected(new Set());
      refresh();
    },
    onError: (e: Error) => pushToast(e.message || "Couldn't mark as paid", "error"),
  });

  const rows = useMemo(() => shares.data?.data ?? [], [shares.data]);
  const total = shares.data?.pagination.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const payable = rows.filter((r) => r.status === "earned" && r.shareAmount > 0 && r.payoutAccount);
  const selectedRows = rows.filter((r) => selected.has(r.id));
  const s = summary.data;

  const kpis = [
    { label: "To pay", value: s ? `${rupees(s.payableAmount)} · ${s.payableCount}` : "—" },
    { label: "Paid", value: s ? `${rupees(s.paidAmount)} · ${s.paidCount}` : "—" },
    { label: "Over-paid", value: s ? `${rupees(s.recoveryDueAmount)} · ${s.recoveryDueCount}` : "—" },
    { label: "Orders with missing cost price", value: s ? String(s.ordersWithMissingCost) : "—" },
  ];

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section className={styles.panel} aria-labelledby="profit-share-heading">
      <div className={styles.head}>
        <h2 id="profit-share-heading" className={styles.heading}>
          Profit share payouts
        </h2>
        <Button size="sm" variant="secondary" isLoading={sync.isPending} onClick={() => sync.mutate()}>
          Sync now
        </Button>
      </div>

      <SettingsCard canEdit={canEdit} />
      <KpiStrip kpis={kpis} moduleId="payments" />

      <div className={table.toolbar}>
        <div className={table.tabs}>
          {TABS.map((t) => (
            <button key={t.id} type="button" className={table.tabChip} data-active={t.id === tab} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <input className={table.search} placeholder="Search order number…" value={search} onChange={(e) => setSearch(e.target.value)} />
        {canPay && tab === "earned" && (
          <Button variant="primary" size="sm" disabled={selectedRows.length === 0} onClick={() => setPaying(selectedRows)}>
            Mark selected paid{selectedRows.length ? ` (${selectedRows.length})` : ""}
          </Button>
        )}
      </div>

      {shares.isError ? (
        <ErrorState message="Couldn't load profit shares." onRetry={() => shares.refetch()} />
      ) : shares.isLoading ? (
        <Card className={styles.settings}>Loading profit shares…</Card>
      ) : rows.length === 0 ? (
        <EmptyState title="No profit shares in this list" />
      ) : (
        <Card className={table.tableCard}>
          <div className={table.tableScroll}>
            <table className={table.table} data-loading={shares.isFetching}>
              <thead>
                <tr>
                  {canPay && tab === "earned" && (
                    <th>
                      <input
                        type="checkbox"
                        aria-label="Select all payable"
                        checked={payable.length > 0 && payable.every((r) => selected.has(r.id))}
                        onChange={(e) => setSelected(new Set(e.target.checked ? payable.map((r) => r.id) : []))}
                      />
                    </th>
                  )}
                  <th>Order</th>
                  <th>Pay to</th>
                  <th>Profit</th>
                  <th>Share</th>
                  <th>Status</th>
                  <th>Earned</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const badge = STATUS[r.status];
                  const canSelect = r.status === "earned" && r.shareAmount > 0 && Boolean(r.payoutAccount);
                  return (
                    <tr key={r.id}>
                      {canPay && tab === "earned" && (
                        <td>
                          <input
                            type="checkbox"
                            aria-label={`Select ${r.orderNumber}`}
                            disabled={!canSelect}
                            checked={selected.has(r.id)}
                            onChange={() => toggle(r.id)}
                          />
                        </td>
                      )}
                      <td>
                        <div className={table.mono}>{r.orderNumber || r.orderId}</div>
                        {r.missingCostLines > 0 && <div className={styles.warn}>{r.missingCostLines} item(s) without cost price</div>}
                      </td>
                      <td>
                        {r.payoutAccount ? (
                          <>
                            <div className={table.name}>{r.payoutAccount.accountHolderName}</div>
                            <div className={table.email}>{payoutText(r.payoutAccount)}</div>
                          </>
                        ) : (
                          <span className={styles.warn}>No bank / UPI added yet</span>
                        )}
                      </td>
                      <td>
                        <div className={table.amount}>{rupees(r.profit)}</div>
                        {r.refundedAmount > 0 && <div className={table.email}>Refunded {rupees(r.refundedAmount)}</div>}
                      </td>
                      <td>
                        <div className={table.amount}>{rupees(r.shareAmount)}</div>
                        <div className={table.email}>{r.percent}%</div>
                      </td>
                      <td>
                        <Badge label={badge.label} tone={badge.tone} />
                        {r.status === "recovery_due" && <div className={table.email}>Paid {rupees(r.paidAmount)}, owed {rupees(r.shareAmount)}</div>}
                        {r.status === "reversed" && r.reversalReason && <div className={table.email}>{r.reversalReason}</div>}
                      </td>
                      <td className={table.meta}>{when(r.earnedAt)}</td>
                      <td>
                        {r.paidAt ? (
                          <>
                            <div className={table.mono}>{r.paymentReference}</div>
                            <div className={table.email}>
                              {when(r.paidAt)}
                              {r.paidBy ? ` · ${r.paidBy}` : ""}
                            </div>
                          </>
                        ) : canPay && canSelect ? (
                          <Button size="sm" variant="secondary" onClick={() => setPaying([r])}>
                            Mark paid
                          </Button>
                        ) : (
                          <span className={table.meta}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {total > PAGE_SIZE && (
        <div className={table.pager}>
          <button type="button" className={table.tabChip} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span className={table.meta}>
            Page {page} of {totalPages}
          </span>
          <button type="button" className={table.tabChip} disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(paying)}
        onOpenChange={(open) => {
          if (!open) {
            setPaying(null);
            setReference("");
          }
        }}
        title={paying && paying.length > 1 ? `Mark ${paying.length} profit shares paid` : "Mark profit share paid"}
        description={
          paying
            ? `Total ${rupees(paying.reduce((sum, r) => sum + r.shareAmount, 0))}. Only confirm after the bank or UPI transfer has gone through.`
            : undefined
        }
        confirmLabel="Mark paid"
        isLoading={markPaid.isPending}
        confirmDisabled={reference.trim().length < 3}
        onConfirm={() => paying && markPaid.mutate(paying)}
      >
        <label className={styles.field}>
          <FieldLabel>Bank / UPI transaction reference (UTR)</FieldLabel>
          <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. UTR or UPI transaction id" autoFocus />
        </label>
      </ConfirmDialog>
    </section>
  );
}
