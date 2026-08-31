import { useState } from "react";
import { useBags, useMarkRacked } from "@/modules/darkstore/hooks/useBags";
import { DARKSTORE_CONFIGS } from "@/services/workspace/data/darkstores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { Bag } from "@/types/darkstore";
import styles from "./BagsPage.module.css";

const CONFIG = DARKSTORE_CONFIGS.bags;
const TABS = CONFIG?.tabs ?? [];

function progressColor(pct: number): string {
  if (pct === 100) return "var(--brand)";
  if (pct >= 50) return "var(--amber-tx)";
  return "var(--red-tx)";
}

/** Derives the next open staging rack for a bag's store from its own store code, e.g.
 * "DS-01 Indiranagar" → "DS01-R01" — a reasonable stand-in since the design doesn't specify which
 * rack a "Mark racked" scan lands on. */
function suggestedRack(store: string): string {
  const code = /DS-(\d+)/.exec(store)?.[1] ?? "01";
  return `DS${code}-R01`;
}

function BagCard({
  bag,
  canMarkRacked,
  onMarkRacked,
  isPending,
}: {
  bag: Bag;
  canMarkRacked: boolean;
  onMarkRacked?: (id: string, rack: string) => void;
  isPending?: boolean;
}) {
  const pct = bag.total > 0 ? Math.round((bag.scanned / bag.total) * 100) : 0;
  return (
    <Card className={styles.bagCard}>
      <div className={styles.cardTop}>
        <span className={styles.bagId}>{bag.id}</span>
        <Badge label={bag.status.label} tone={bag.status.tone} />
      </div>
      <div className={styles.cardMeta}>
        {bag.order} · {bag.store}
      </div>
      <div className={styles.cardMeta}>{bag.picker !== "—" ? bag.picker : "Unassigned"}</div>

      <div className={styles.barRow}>
        <div className={styles.bar}>
          <div className={styles.barFill} style={{ width: `${pct}%`, background: progressColor(pct) }} />
        </div>
        <span className={styles.barLabel}>
          {bag.scanned} / {bag.total}
        </span>
      </div>

      <div className={styles.remaining} data-done={bag.total - bag.scanned <= 0}>
        {bag.total - bag.scanned > 0 ? `${bag.total - bag.scanned} item(s) still to scan` : "All items verified"}
      </div>
      <div className={styles.cardMeta}>{bag.rack !== "—" ? `Rack ${bag.rack}` : "Not racked"}</div>

      {canMarkRacked && onMarkRacked ? (
        <div className={styles.cardActions}>
          <Button size="sm" isLoading={isPending} onClick={() => onMarkRacked(bag.id, suggestedRack(bag.store))}>
            Mark racked
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

export function BagsPage() {
  const { data: bags, isLoading, isError, refetch } = useBags();
  const markRacked = useMarkRacked();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState(TABS[0] ?? "Bag queue");
  const [rackingId, setRackingId] = useState<string | undefined>(undefined);

  if (isLoading) return <CardSkeleton />;
  if (isError || !bags) return <ErrorState message="Couldn't load bags." onRetry={() => refetch()} />;

  const canEdit = can("bags", "edit");

  function handleMarkRacked(id: string, rack: string) {
    setRackingId(id);
    markRacked.mutate(
      { id, rack },
      {
        onSuccess: () => {
          pushToast(`${id} racked at ${rack}`, "success");
          setRackingId(undefined);
        },
        onError: () => setRackingId(undefined),
      }
    );
  }

  const byTab = (t: string) => bags.filter((b) => b.tab === t);
  const shown = tab === "Exceptions" ? [] : byTab(tab);
  const exceptions = byTab("Exceptions");

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="bags" flow={CONFIG?.flow} activeIndex={CONFIG?.flowAt} />

      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="bags" /> : null}

      {CONFIG && CONFIG.flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={CONFIG.flow} activeIndex={CONFIG.flowAt} />
        </Card>
      ) : null}

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Exceptions" ? (
        exceptions.length === 0 ? (
          <EmptyState title="No exceptions" description="No barcode exceptions right now." />
        ) : (
          <div className={styles.alertList}>
            {exceptions.map((bag) => (
              <Card key={bag.id} className={styles.alertRow}>
                <div className={styles.alertMain}>
                  <span className={styles.bagId}>{bag.id}</span>
                  <span className={styles.cardMeta}>
                    {bag.order} · {bag.store}
                  </span>
                </div>
                <div className={styles.alertEnd}>
                  <span className={styles.cardMeta}>
                    {bag.scanned} / {bag.total} scanned
                  </span>
                  <Badge label={bag.status.label} tone={bag.status.tone} />
                </div>
              </Card>
            ))}
          </div>
        )
      ) : shown.length === 0 ? (
        <EmptyState title={`Nothing in "${tab}"`} />
      ) : (
        <div className={styles.cardGrid}>
          {shown.map((bag) => (
            <BagCard
              key={bag.id}
              bag={bag}
              canMarkRacked={canEdit && tab === "Awaiting rack"}
              onMarkRacked={handleMarkRacked}
              isPending={markRacked.isPending && rackingId === bag.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
