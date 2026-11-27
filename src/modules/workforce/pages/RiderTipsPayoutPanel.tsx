import { useEffect, useState } from "react";
import { api } from "@/lib/apiClient";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FieldLabel } from "@/components/ui/Input";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import styles from "./RiderTipsPayoutPanel.module.css";

interface Overview {
  provider: { configured: boolean; name: string | null; canTransfer: boolean; reason: string };
  availableBalance: number;
  pendingBalance: number;
  reservedBalance: number;
  totalTips: number;
  tipCount: number;
  failedTransactions: number;
  lastClosedWeek: string;
  payouts: Array<{ status: string; count: number; amount: number }>;
}

interface PayoutRow {
  id: string;
  riderId: string;
  riderName: string;
  cycle: string;
  weekKey: string;
  weekDelivery: number;
  weekTips: number;
  payableAmount: number;
  status: string;
  paymentReference?: string | null;
  failureReason?: string | null;
}

interface TipRow {
  id: string;
  riderName: string;
  amount: number;
  status: string;
  description: string;
  createdAt: string;
}

interface Ledger {
  rider: { name: string; status?: string };
  wallet: { availableBalance: number; pendingBalance: number; reservedBalance: number; totalTips: number; totalDeliveryEarnings: number };
  transactions: Array<{ id: string; description: string; amount: number; category: string | null; status: string; type: string }>;
}

const inr = (n: number) => `₹${(Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export function RiderTipsPayoutPanel() {
  const pushToast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canApprove = can("rider-earn", "approve");
  const canCreate = can("rider-earn", "create");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [payouts, setPayouts] = useState<PayoutRow[]>([]);
  const [tips, setTips] = useState<TipRow[]>([]);
  const [failed, setFailed] = useState<{ transactions: Array<{ id: string; description: string; amount: number }>; payouts: PayoutRow[] }>({ transactions: [], payouts: [] });
  const [riderId, setRiderId] = useState("");
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [referenceFor, setReferenceFor] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState("");

  async function reload() {
    const [nextOverview, nextPayouts, nextTips, nextFailed] = await Promise.all([
      api.get<Overview>("/api/v1/admin/rider-earnings/overview"),
      api.get<{ items: PayoutRow[] }>("/api/v1/admin/rider-earnings/payouts?limit=20"),
      api.get<{ items: TipRow[] }>("/api/v1/admin/rider-earnings/tips?limit=10"),
      api.get<{ transactions: Array<{ id: string; description: string; amount: number }>; payouts: PayoutRow[] }>("/api/v1/admin/rider-earnings/failed"),
    ]);
    setOverview(nextOverview);
    setPayouts(nextPayouts.items || []);
    setTips(nextTips.items || []);
    setFailed(nextFailed);
  }

  useEffect(() => {
    void reload().catch((err) => pushToast(err instanceof Error ? err.message : "Couldn't load rider payouts", "error"));
  }, [pushToast]);

  async function run(id: string, work: () => Promise<unknown>, success: string) {
    setBusy(id);
    try {
      await work();
      pushToast(success, "success");
      await reload();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Request failed", "error");
    } finally {
      setBusy("");
    }
  }

  async function exportWeek() {
    const week = overview?.lastClosedWeek;
    const file = await api.get<{ filename: string; csv: string }>(`/api/v1/admin/rider-earnings/payouts/export${week ? `?weekKey=${week}` : ""}`);
    const blob = new Blob([file.csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card className={styles.panel}>
      <div className={styles.head}>
        <div>
          <div className={styles.title}>Tips and weekly payouts</div>
          <p className={styles.reason}>{overview?.provider.reason || "Loading payout provider status…"}</p>
        </div>
        <div className={styles.actions}>
          {canCreate ? (
            <Button size="sm" onClick={() => void run("generate", () => api.post("/api/v1/admin/rider-earnings/payouts/generate"), "Weekly payout records generated")} isLoading={busy === "generate"}>
              Generate week
            </Button>
          ) : null}
          <Button size="sm" variant="secondary" onClick={() => void exportWeek().catch((err) => pushToast(err instanceof Error ? err.message : "Export failed", "error"))}>
            Export week
          </Button>
        </div>
      </div>

      {overview ? (
        <div className={styles.kpis}>
          <Kpi label="Available" value={inr(overview.availableBalance)} />
          <Kpi label="Pending earnings" value={inr(overview.pendingBalance)} />
          <Kpi label="Reserved" value={inr(overview.reservedBalance)} />
          <Kpi label="Tips" value={inr(overview.totalTips)} />
          <Kpi label="Failed txns" value={String(overview.failedTransactions)} />
        </div>
      ) : null}

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Rider</th>
            <th>Week</th>
            <th>Delivery</th>
            <th>Tips</th>
            <th>Payable</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {payouts.length === 0 ? (
            <tr><td colSpan={7}>No weekly payout records yet.</td></tr>
          ) : payouts.map((row) => (
            <tr key={row.id}>
              <td>{row.riderName}</td>
              <td>{row.cycle}</td>
              <td>{inr(row.weekDelivery)}</td>
              <td>{inr(row.weekTips)}</td>
              <td>{inr(row.payableAmount)}</td>
              <td>{row.status}{row.paymentReference ? ` · ${row.paymentReference}` : ""}{row.failureReason ? ` · ${row.failureReason}` : ""}</td>
              <td className={styles.rowActions}>
                {canApprove && (row.status === "pending" || row.status === "processing") ? (
                  <>
                    {row.status === "pending" ? (
                      <Button size="sm" variant="secondary" disabled={busy === row.id} onClick={() => void run(row.id, () => api.post(`/api/v1/admin/rider-earnings/payouts/${row.id}/process`), "Payout is processing. It is not paid yet.")}>Process</Button>
                    ) : null}
                    <Button size="sm" disabled={busy === row.id} onClick={() => { setReferenceFor(row.id); setReference(""); }}>Record transfer</Button>
                    <Button size="sm" variant="danger" disabled={busy === row.id} onClick={() => {
                      const reason = window.prompt("Reason for rejecting this payout") || "";
                      if (reason.trim().length < 3) return;
                      void run(row.id, () => api.post(`/api/v1/admin/rider-earnings/payouts/${row.id}/reject`, { reason }), "Payout rejected and balance restored");
                    }}>Reject</Button>
                  </>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {referenceFor ? (
        <div className={styles.confirm}>
          <FieldLabel>Bank or provider reference</FieldLabel>
          <Input value={reference} onChange={(event) => setReference(event.target.value)} placeholder="UTR or provider settlement id" />
          <div className={styles.actions}>
            <Button size="sm" disabled={reference.trim().length < 4} onClick={() => void run(referenceFor, async () => {
              await api.post(`/api/v1/admin/rider-earnings/payouts/${referenceFor}/confirm`, { paymentReference: reference.trim() });
              setReferenceFor(null);
            }, "Payout marked paid after the reference was recorded")}>Confirm paid</Button>
            <Button size="sm" variant="ghost" onClick={() => setReferenceFor(null)}>Cancel</Button>
          </div>
          <p className={styles.reason}>Paid is recorded only after this reference is saved. Generating a payout does not transfer money.</p>
        </div>
      ) : null}

      <div className={styles.split}>
        <div>
          <div className={styles.subtitle}>Recent tips</div>
          {tips.length === 0 ? <p className={styles.reason}>No tip credits yet.</p> : tips.map((tip) => (
            <div key={tip.id} className={styles.line}>{tip.riderName} · {inr(tip.amount)} · {tip.status}</div>
          ))}
        </div>
        <div>
          <div className={styles.subtitle}>Failed</div>
          {failed.transactions.length === 0 && failed.payouts.length === 0 ? <p className={styles.reason}>No failed earnings transactions.</p> : null}
          {failed.payouts.map((row) => <div key={row.id} className={styles.line}>{row.riderName} payout {inr(row.payableAmount)} · {row.failureReason}</div>)}
          {failed.transactions.map((row) => <div key={row.id} className={styles.line}>{row.description} · {inr(row.amount)}</div>)}
        </div>
      </div>

      <div className={styles.confirm}>
        <FieldLabel>Rider transaction history</FieldLabel>
        <div className={styles.actions}>
          <Input value={riderId} onChange={(event) => setRiderId(event.target.value)} placeholder="Rider id" />
          <Button size="sm" onClick={() => void api.get<Ledger>(`/api/v1/admin/rider-earnings/riders/${riderId.trim()}/ledger`).then(setLedger).catch((err) => pushToast(err instanceof Error ? err.message : "Rider not found", "error"))}>View</Button>
        </div>
        {ledger ? (
          <div>
            <p className={styles.reason}>{ledger.rider.name} · available {inr(ledger.wallet.availableBalance)} · delivery {inr(ledger.wallet.totalDeliveryEarnings)} · tips {inr(ledger.wallet.totalTips)} · pending {inr(ledger.wallet.pendingBalance)}</p>
            {ledger.transactions.slice(0, 8).map((txn) => (
              <div key={txn.id} className={styles.line}>{txn.type} {inr(txn.amount)} · {txn.category || "other"} · {txn.description}</div>
            ))}
          </div>
        ) : null}
      </div>
    </Card>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.kpi}>
      <div className={styles.kpiLabel}>{label}</div>
      <div className={styles.kpiValue}>{value}</div>
    </div>
  );
}
