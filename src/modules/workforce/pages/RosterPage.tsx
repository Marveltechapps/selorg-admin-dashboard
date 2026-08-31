import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useRoster, useApproveSwap, useFillGap } from "@/modules/workforce/hooks/useRoster";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { RosterEntry } from "@/types/workforce";
import styles from "./RosterPage.module.css";

const CONFIG = WORKFORCE_CONFIGS.roster;

/** "Unfilled" isn't its own bucket in the source data — cross-checking the design's own rows
 * shows it's exactly the understaffed subset of Today + Tomorrow (see rosterSeed.ts), so it's
 * computed here rather than re-transcribed. */
function entriesForTab(entries: RosterEntry[], tab: string): RosterEntry[] {
  if (tab === "Unfilled") {
    return entries.filter((e) => (e.tab === "Today" || e.tab === "Tomorrow") && e.status.label === "Understaffed");
  }
  return entries.filter((e) => e.tab === tab);
}

export function RosterPage() {
  const { data: entries, isLoading, isError, refetch } = useRoster();
  const approveSwap = useApproveSwap();
  const fillGap = useFillGap();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState(CONFIG?.tabs[0] ?? "Today");
  const [approvingId, setApprovingId] = useState<string | undefined>(undefined);
  const [fillingId, setFillingId] = useState<string | undefined>(undefined);

  const filtered = useMemo(() => entriesForTab(entries ?? [], tab), [entries, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !entries) return <ErrorState message="Couldn't load the roster." onRetry={() => refetch()} />;

  const canApprove = can("roster", "approve");
  const canAssign = can("roster", "assign");

  function handleApprove(id: string) {
    setApprovingId(id);
    approveSwap.mutate(id, {
      onSuccess: () => {
        pushToast("Swap request approved", "success");
        setApprovingId(undefined);
      },
      onError: () => setApprovingId(undefined),
    });
  }

  function handleFillGap(entry: RosterEntry) {
    setFillingId(entry.id);
    fillGap.mutate(entry.id, {
      onSuccess: () => {
        pushToast(`${entry.shift} · gap reduced`, "success");
        setFillingId(undefined);
      },
      onError: () => setFillingId(undefined),
    });
  }

  return (
    <div className={styles.wrap}>
      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="roster" /> : null}

      {CONFIG && CONFIG.flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={CONFIG.flow} activeIndex={CONFIG.flowAt} />
        </Card>
      ) : null}

      <div className={styles.tabs}>
        {(CONFIG?.tabs ?? []).map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`Nothing in "${tab}"`} />
      ) : tab === "Swap requests" ? (
        <div className={styles.list}>
          {filtered.map((entry) => (
            <Card key={entry.id} className={styles.swapRow}>
              <div className={styles.rowMain}>
                <div className={styles.shiftName}>{entry.shift}</div>
                <div className={styles.metaLine}>{entry.location}</div>
                <div className={styles.metaLine}>Starts {entry.starts}</div>
              </div>
              <Badge label={entry.status.label} tone={entry.status.tone} />
              {canApprove && entry.status.label === "Awaiting approval" ? (
                <Button
                  size="sm"
                  variant="primary"
                  isLoading={approveSwap.isPending && approvingId === entry.id}
                  onClick={() => handleApprove(entry.id)}
                >
                  <CheckCircle2 size={13} /> Approve
                </Button>
              ) : null}
            </Card>
          ))}
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map((entry) => (
            <Card
              key={entry.id}
              className={styles.card}
              data-flag={entry.status.tone === "red" ? "red" : entry.status.tone === "amber" ? "amber" : undefined}
            >
              <div className={styles.cardHeader}>
                <div>
                  <div className={styles.shiftName}>{entry.shift}</div>
                  <div className={styles.metaLine}>{entry.location}</div>
                </div>
                <Badge label={entry.status.label} tone={entry.status.tone} />
              </div>

              <div className={styles.staffGrid}>
                <div className={styles.staffCell}>
                  <span className={styles.staffValue}>{entry.assigned}</span>
                  <span className={styles.staffLabel}>Assigned</span>
                </div>
                <div className={styles.staffCell}>
                  <span className={styles.staffValue}>{entry.target}</span>
                  <span className={styles.staffLabel}>Target</span>
                </div>
                <div className={styles.staffCell}>
                  <span className={styles.staffValue}>{entry.confirmed}</span>
                  <span className={styles.staffLabel}>Confirmed</span>
                </div>
                <div className={styles.staffCell}>
                  <span className={styles.staffValue} data-tone={entry.gap !== "0" ? "amber" : undefined}>
                    {entry.gap}
                  </span>
                  <span className={styles.staffLabel}>Gap</span>
                </div>
              </div>

              <div className={styles.barRow}>
                <div className={styles.dualBar}>
                  <div
                    className={styles.dualBarAssigned}
                    style={{
                      width: `${Math.min(100, Math.round((Number(entry.assigned) / Math.max(1, Number(entry.target))) * 100))}%`,
                    }}
                  />
                  <div
                    className={styles.dualBarConfirmed}
                    style={{
                      width: `${Math.min(100, Math.round((Number(entry.confirmed) / Math.max(1, Number(entry.target))) * 100))}%`,
                    }}
                  />
                </div>
                <span className={styles.gapText}>
                  {entry.gap !== "0" ? `${entry.gap} short` : "Fully staffed"}
                </span>
              </div>

              <div className={styles.cardBottom}>
                <div className={styles.metaLine}>Starts {entry.starts}</div>
                <div className={styles.cardActions}>
                  {canAssign && entry.gap !== "0" ? (
                    <Button
                      size="sm"
                      variant="primary"
                      isLoading={fillGap.isPending && fillingId === entry.id}
                      onClick={() => handleFillGap(entry)}
                    >
                      Fill gap
                    </Button>
                  ) : null}
                  <Button size="sm" onClick={() => pushToast(`Reminder sent for ${entry.shift}`, "info")}>
                    Remind
                  </Button>
                  <Button size="sm" onClick={() => pushToast(`Opening ${entry.shift}`, "info")}>
                    Open
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
