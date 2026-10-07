import { useMemo, useState } from "react";
import { CheckCircle2, ListChecks, Plus } from "lucide-react";
import { useApprovePayoutRun, useGeneratePayoutRun, usePayoutRun, usePayouts } from "@/modules/workforce/hooks/usePayouts";
import { closedWeekStarts, weekLabel } from "@/services/workforce/payoutsService";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldLabel } from "@/components/ui/Input";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { PayoutRun, PayoutWorkforce } from "@/types/workforce";
import styles from "./PayoutsPage.module.css";

const CONFIG = WORKFORCE_CONFIGS.payouts;
const EARN_MODULE: Record<PayoutWorkforce, "rider-earn" | "picker-earn"> = { rider: "rider-earn", picker: "picker-earn" };
const WORKFORCE_LABEL: Record<PayoutWorkforce, string> = { rider: "Riders", picker: "Pickers" };
const WEEK_OPTIONS = 8;

function workforceOf(run: PayoutRun): PayoutWorkforce {
  return run.workforce === "Pickers" ? "picker" : "rider";
}

function rupees(n: number): string {
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function PayoutsPage() {
  const { data: runs, isLoading, isError, refetch } = usePayouts();
  const approveRun = useApprovePayoutRun();
  const generateRun = useGeneratePayoutRun();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState(CONFIG?.tabs[0] ?? "Current run");
  const [approveTarget, setApproveTarget] = useState<PayoutRun | null>(null);
  const [linesFor, setLinesFor] = useState<PayoutRun | null>(null);
  const [generateOpen, setGenerateOpen] = useState(false);

  const creatable = (["rider", "picker"] as const).filter((w) => can(EARN_MODULE[w], "create"));
  const weeks = useMemo(() => closedWeekStarts(WEEK_OPTIONS), []);
  const [genWorkforce, setGenWorkforce] = useState<PayoutWorkforce>("rider");
  const [genWeek, setGenWeek] = useState<string>(weeks[0]!);

  const filtered = useMemo(() => (runs ?? []).filter((r) => r.tab === tab), [runs, tab]);
  const runDetail = usePayoutRun(linesFor?.id ?? null);

  if (isLoading) return <CardSkeleton />;
  if (isError || !runs) return <ErrorState message="Couldn't load payout runs." onRetry={() => refetch()} />;

  const awaiting = runs.filter((r) => r.status.label === "Awaiting approval");
  const duplicate = runs.find((r) => r.weekStart === genWeek && workforceOf(r) === genWorkforce);

  function openGenerate() {
    setGenWorkforce(creatable[0] ?? "rider");
    setGenWeek(weeks[0]!);
    setGenerateOpen(true);
  }

  function submitGenerate() {
    if (generateRun.isPending || duplicate) return;
    generateRun.mutate(
      { weekStart: genWeek, workforce: genWorkforce },
      {
        onSuccess: (run) => {
          pushToast(`${run.run} generated — ${run.people} ${Number(run.people) === 1 ? "person" : "people"}, net ${run.net}`, "success");
          setGenerateOpen(false);
          setTab("Current run");
        },
        onError: (e) => pushToast((e as Error).message || "Couldn't generate the payout run", "error"),
      },
    );
  }

  function confirmApprove() {
    const run = approveTarget;
    if (!run || approveRun.isPending) return;
    approveRun.mutate(run.id, {
      onSuccess: () => {
        pushToast(`${run.run} (${run.workforce}) approved`, "success");
        setApproveTarget(null);
      },
      onError: (e) => pushToast((e as Error).message || "Couldn't approve the run", "error"),
    });
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId="payouts"
        kpis={[
          { value: String(runs.length), label: "Payout runs" },
          { value: String(awaiting.length), label: "Awaiting approval" },
          { value: String(runs.filter((r) => r.status.label === "Approved").length), label: "Approved" },
          { value: String(filtered.length), label: "In this view" },
        ]}
      />

      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {(CONFIG?.tabs ?? []).map((t) => (
            <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        {creatable.length ? (
          <Button size="sm" variant="primary" onClick={openGenerate}>
            <Plus size={13} /> Generate payout run
          </Button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`Nothing in "${tab}"`} />
      ) : (
        <div className={styles.list}>
          {filtered.map((run) => {
            const canApprove = can(EARN_MODULE[workforceOf(run)], "approve");
            return (
              <Card key={run.id} className={styles.row}>
                <div className={styles.rowMain}>
                  <div className={styles.refLine}>
                    <span className={styles.ref}>{run.run}</span>
                    <Badge label={run.status.label} tone={run.status.tone} />
                  </div>
                  <div className={styles.metaLine}>
                    {run.workforce} · {run.cycle} · {run.people} {Number(run.people) === 1 ? "person" : "people"}
                    {run.heldCount ? ` · ${run.heldCount} on hold (${run.heldNet})` : ""}
                  </div>
                  {run.approvedBy ? <div className={styles.metaLine}>Approved by {run.approvedBy}</div> : null}
                </div>

                <div className={styles.metricsGrid}>
                  <div className={styles.metric}>
                    <span className={styles.metricValue}>{run.gross}</span>
                    <span className={styles.metricLabel}>Gross</span>
                  </div>
                  <div className={styles.metric}>
                    <span className={styles.metricValue}>{run.deductions}</span>
                    <span className={styles.metricLabel}>Deductions</span>
                  </div>
                  <div className={styles.metric} data-emphasis="true">
                    <span className={styles.metricValue}>{run.net}</span>
                    <span className={styles.metricLabel}>Net payable</span>
                  </div>
                </div>

                <div className={styles.actionsRow}>
                  <Button size="sm" variant="ghost" onClick={() => setLinesFor(run)}>
                    <ListChecks size={13} /> Lines
                  </Button>
                  {canApprove && run.status.label === "Awaiting approval" ? (
                    <Button size="sm" variant="primary" onClick={() => setApproveTarget(run)}>
                      <CheckCircle2 size={13} /> Approve
                    </Button>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={generateOpen}
        onOpenChange={setGenerateOpen}
        title="Generate payout run"
        description="Locks the week's wallet ledger (earnings, incentives and adjustments) into a run for approval. Suspended workers are held."
        footer={
          <>
            <Button variant="ghost" onClick={() => setGenerateOpen(false)}>Cancel</Button>
            <Button variant="primary" isLoading={generateRun.isPending} disabled={Boolean(duplicate)} onClick={submitGenerate}>
              Generate run
            </Button>
          </>
        }
      >
        <div className={styles.form}>
          <FieldLabel>Workforce</FieldLabel>
          <select className={styles.select} value={genWorkforce} onChange={(e) => setGenWorkforce(e.target.value as PayoutWorkforce)}>
            {creatable.map((w) => <option key={w} value={w}>{WORKFORCE_LABEL[w]}</option>)}
          </select>
          <FieldLabel>Week (Monday – Sunday)</FieldLabel>
          <select className={styles.select} value={genWeek} onChange={(e) => setGenWeek(e.target.value)}>
            {weeks.map((w) => <option key={w} value={w}>{weekLabel(w)}</option>)}
          </select>
          {duplicate ? (
            <div className={styles.warn}>
              {duplicate.run} already covers this week for {duplicate.workforce.toLowerCase()} ({duplicate.status.label.toLowerCase()}). Pick another week.
            </div>
          ) : null}
        </div>
      </Dialog>

      <ConfirmDialog
        open={approveTarget !== null}
        onOpenChange={(v) => { if (!v) setApproveTarget(null); }}
        title={`Approve ${approveTarget?.run ?? ""} (${approveTarget?.workforce ?? ""})?`}
        description={approveTarget
          ? `${approveTarget.people} people · net payable ${approveTarget.net}${approveTarget.heldCount ? ` · ${approveTarget.heldCount} held back` : ""}. Approval releases the run to Finance for the bank file.`
          : undefined}
        confirmLabel="Approve run"
        isLoading={approveRun.isPending}
        onConfirm={confirmApprove}
      />

      <Dialog
        open={linesFor !== null}
        onOpenChange={(v) => { if (!v) setLinesFor(null); }}
        title={linesFor ? `${linesFor.run} · ${linesFor.workforce}` : ""}
        description={linesFor?.cycle}
      >
        {runDetail.isLoading ? <div className={styles.metaLine}>Loading lines…</div> : null}
        {runDetail.isError ? <div className={styles.warn}>{(runDetail.error as Error).message}</div> : null}
        {runDetail.data ? (
          runDetail.data.lines.length === 0 ? (
            <EmptyState title="No lines in this run" />
          ) : (
            <table className={styles.linesTable}>
              <thead>
                <tr><th>Person</th><th>Gross</th><th>Deductions</th><th>Net</th><th /></tr>
              </thead>
              <tbody>
                {runDetail.data.lines.map((l) => (
                  <tr key={l.userId}>
                    <td>
                      <div className={styles.lineName}>{l.name}</div>
                      <div className={styles.metaLine}>{[l.phone, l.store].filter(Boolean).join(" · ") || "—"}</div>
                    </td>
                    <td>{rupees(l.gross)}</td>
                    <td>{rupees(l.deductions)}</td>
                    <td className={styles.lineNet}>{rupees(l.net)}</td>
                    <td>{l.onHold ? <Badge label={l.holdReason ?? "On hold"} tone="red" /> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : null}
      </Dialog>
    </div>
  );
}
