import { useMemo, useState } from "react";
import { SEED_RACKS, SEED_RACK_STORE_SUMMARIES } from "@/services/darkstore/racksSeed";
import { useRacks, useRackStoreSummaries } from "@/modules/darkstore/hooks/useRacks";
import { DARKSTORE_CONFIGS } from "@/services/workspace/data/darkstores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { DsRack } from "@/types/darkstore";
import styles from "./RacksPage.module.css";

const CONFIG = DARKSTORE_CONFIGS.racks;
const TABS = CONFIG?.tabs ?? [];
const NEAR_CAPACITY_THRESHOLD = 0.85;

function RackCard({ rack }: { rack: DsRack }) {
  const pct = rack.capacity > 0 ? rack.occupied / rack.capacity : 0;
  const nearCapacity = pct >= NEAR_CAPACITY_THRESHOLD;
  return (
    <Card className={styles.rackCard}>
      <div className={styles.cardTop}>
        <span className={styles.rackId}>{rack.id}</span>
        <Badge label={rack.status.label} tone={rack.status.tone} />
      </div>
      <div className={styles.cardMeta}>
        {rack.store} · {rack.zone}
      </div>
      <div className={styles.cardMeta}>{rack.barcode}</div>
      <div className={styles.cardMeta}>
        {rack.occupied}/{rack.capacity} slots · {rack.available} available
      </div>

      <div className={styles.slotGrid}>
        {Array.from({ length: rack.capacity }).map((_, i) => (
          <div
            key={i}
            className={styles.slotCell}
            data-filled={i < rack.occupied}
            data-near-capacity={nearCapacity}
          />
        ))}
      </div>
    </Card>
  );
}

export function RacksPage() {
  const [tab, setTab] = useState(TABS[0] ?? "All racks");
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: apiRacks } = useRacks();
  const { data: apiStoreSummaries } = useRackStoreSummaries();

  const racks = apiRacks && apiRacks.length > 0 ? apiRacks : SEED_RACKS;
  const storeSummaries = apiStoreSummaries && apiStoreSummaries.length > 0 ? apiStoreSummaries : SEED_RACK_STORE_SUMMARIES;

  const nearCapacity = useMemo(
    () => racks.filter((r) => r.capacity > 0 && r.occupied / r.capacity >= NEAR_CAPACITY_THRESHOLD),
    [racks]
  );
  const inactive = useMemo(() => racks.filter((r) => r.status.label === "Inactive"), [racks]);

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="racks" flow={CONFIG?.flow} activeIndex={CONFIG?.flowAt} />

      <div className={styles.headerRow}>
        {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="racks" /> : null}
        {can("racks", "create") ? (
          <Button variant="primary" onClick={() => pushToast("New staging rack — draft created", "success")}>
            + New staging rack
          </Button>
        ) : null}
      </div>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "By store" ? (
        <div className={styles.storeGrid}>
          {storeSummaries.map((s) => (
            <Card key={s.store} className={styles.storeCard}>
              <div className={styles.cardTop}>
                <span className={styles.storeName}>{s.store}</span>
                <Badge label={s.status.label} tone={s.status.tone} />
              </div>
              <div className={styles.cardMeta}>
                {s.rackCount} · {s.zones}
              </div>
              <div className={styles.statRow}>
                <div className={styles.statCell}>
                  <span className={styles.statValue}>{s.capacity}</span>
                  <span className={styles.statLabel}>Capacity</span>
                </div>
                <div className={styles.statCell}>
                  <span className={styles.statValue}>{s.occupied}</span>
                  <span className={styles.statLabel}>Occupied</span>
                </div>
                <div className={styles.statCell}>
                  <span className={styles.statValue}>{s.available}</span>
                  <span className={styles.statLabel}>Available</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : tab === "Near capacity" ? (
        nearCapacity.length === 0 ? (
          <EmptyState title="No racks near capacity" />
        ) : (
          <div className={styles.rackGrid}>
            {nearCapacity.map((r) => (
              <RackCard key={r.id} rack={r} />
            ))}
          </div>
        )
      ) : tab === "Inactive" ? (
        inactive.length === 0 ? (
          <EmptyState title="No inactive racks" />
        ) : (
          <div className={styles.rackGrid}>
            {inactive.map((r) => (
              <RackCard key={r.id} rack={r} />
            ))}
          </div>
        )
      ) : (
        <div className={styles.rackGrid}>
          {racks.map((r) => (
            <RackCard key={r.id} rack={r} />
          ))}
        </div>
      )}
    </div>
  );
}
