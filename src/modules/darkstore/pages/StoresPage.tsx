import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStores } from "@/modules/darkstore/hooks/useStores";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import type { KpiStat } from "@/types/common";
import type { DarkStoreCard } from "@/types/darkstore";
import styles from "./StoresPage.module.css";

const TABS = ["All stores", "At risk", "Low stock"];

function isLowStock(store: DarkStoreCard): boolean {
  return store.inventory.tone === "red" || store.inventory.tone === "amber";
}

function isAtRisk(store: DarkStoreCard): boolean {
  return store.status.tone === "red" || isLowStock(store) || (store.capacityPct != null && store.capacityPct >= 90);
}

export function StoresPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(TABS[0]);
  const connected = useOpsConnection();
  const { data: apiStores = [], isLoading, isError, refetch } = useStores();

  const stores = useMemo(() => {
    if (tab === "At risk") return apiStores.filter(isAtRisk);
    if (tab === "Low stock") return apiStores.filter(isLowStock);
    return apiStores;
  }, [tab, apiStores]);

  const kpis: KpiStat[] = useMemo(() => {
    const total = apiStores.length;
    const open = apiStores.filter((s) => s.status.tone === "green").length;
    const atRisk = apiStores.filter(isAtRisk).length;
    const sum = (key: keyof DarkStoreCard) => apiStores.reduce((n, s) => n + Number(s[key] || 0), 0);
    return [
      { value: String(total), label: "Dark stores" },
      { value: String(open), label: "Open" },
      { value: String(sum("activeOrders")), label: "Active orders" },
      { value: `${sum("pickersOnline")}/${sum("pickers")}`, label: "Pickers online" },
      { value: `${sum("ridersOnline")}/${sum("deliveryBoys")}`, label: "Riders online" },
      { value: String(atRisk), label: "At risk", color: atRisk > 0 ? "var(--red-tx)" : undefined },
    ];
  }, [apiStores]);

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="stores" />

      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {TABS.map((t) => (
            <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <span className={styles.livePill} data-live={connected}>
          {connected ? "Live" : "Refreshing every 15s"}
        </span>
      </div>

      {isLoading && apiStores.length === 0 ? (
        <EmptyState title="Loading dark stores…" />
      ) : isError && apiStores.length === 0 ? (
        <ErrorState message="Couldn't load dark stores." onRetry={() => refetch()} />
      ) : stores.length === 0 ? (
        <EmptyState title={`No stores in "${tab}"`} />
      ) : (
        <div className={styles.storeGrid}>
          {stores.map((s) => (
            <button
              key={s.id}
              type="button"
              className={styles.storeCardBtn}
              onClick={() => navigate(`/stores/${encodeURIComponent(s.id)}`)}
            >
              <Card className={styles.storeCard}>
                <div className={styles.cardTop}>
                  <span className={styles.storeName}>{s.store}</span>
                  <Badge label={s.status.label} tone={s.status.tone} />
                </div>
                <div className={styles.cardMeta}>{[s.code, s.city, s.hours].filter(Boolean).join(" · ")}</div>

                <div className={styles.staffChip}>
                  <span className={styles.staffCount}>{s.staff}</span>
                  <span className={styles.staffLabel}>staff</span>
                  <span className={styles.mgrName}>· {s.manager !== "—" ? s.manager : "No manager"}</span>
                </div>

                <div className={styles.capRow}>
                  {s.capacityPct == null ? (
                    <span className={styles.capLabel}>No staging racks</span>
                  ) : (
                    <>
                      <div className={styles.capBar}>
                        <div className={styles.capBarFill} style={{ width: `${Math.min(s.capacityPct, 100)}%` }} />
                      </div>
                      <span className={styles.capLabel}>{s.capacityPct}% racks full</span>
                    </>
                  )}
                </div>

                <div className={styles.statRow}>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{s.activeOrders}</span>
                    <span className={styles.statLabel}>Active</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{s.picking}</span>
                    <span className={styles.statLabel}>Picking</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{s.packing}</span>
                    <span className={styles.statLabel}>Packing</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{s.delivering}</span>
                    <span className={styles.statLabel}>On the way</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>
                      {s.pickersOnline}/{s.pickers}
                    </span>
                    <span className={styles.statLabel}>Pickers on</span>
                  </div>
                  <div className={styles.statCell}>
                    <Badge label={s.inventory.label} tone={s.inventory.tone} />
                    <span className={styles.statLabel}>Inventory</span>
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
