import { useMemo, useState } from "react";
import { SEED_DARK_STORES } from "@/services/darkstore/storesSeed";
import {
  useStores,
  useStoreRecords,
  useDeleteStore,
  type DarkStoreRecord,
} from "@/modules/darkstore/hooks/useStores";
import { DARKSTORE_CONFIGS } from "@/services/workspace/data/darkstores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { StoreEditorDialog } from "@/modules/darkstore/components/StoreEditorDialog";
import type { DarkStoreCard } from "@/types/darkstore";
import styles from "./StoresPage.module.css";

const CONFIG = DARKSTORE_CONFIGS.stores;
const TABS = CONFIG?.tabs ?? [];

export function StoresPage() {
  const [tab, setTab] = useState(TABS[0] ?? "All stores");
  const { data: apiStores } = useStores();
  const { data: records = [] } = useStoreRecords();
  const deleteMut = useDeleteStore();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<DarkStoreRecord | null>(null);

  const allStores = apiStores && apiStores.length > 0 ? apiStores : SEED_DARK_STORES;
  const [selectedId, setSelectedId] = useState<string | undefined>(allStores[0]?.id);

  const stores = useMemo(() => {
    if (tab === "At risk") return allStores.filter((s) => s.status.label === "At risk");
    if (tab === "Low stock") return allStores.filter((s) => s.inventory.label === "Low stock");
    return allStores;
  }, [tab, allStores]);

  const selected: DarkStoreCard | undefined =
    stores.find((s) => s.id === selectedId) ?? stores[0] ?? allStores.find((s) => s.id === selectedId);
  const selectedRecord = records.find((r) => r._id === selected?.id) || null;

  function openCreate() {
    setEditing(null);
    setEditorOpen(true);
  }

  function openEdit(id: string) {
    const rec = records.find((r) => r._id === id);
    if (!rec) return;
    setEditing(rec);
    setEditorOpen(true);
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete dark store "${name}"? This cannot be undone.`)) return;
    try {
      await deleteMut.mutateAsync(id);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Delete failed");
    }
  }

  return (
    <div className={styles.wrap}>
      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="stores" /> : null}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div className={styles.tabs}>
          {TABS.map((t) => (
            <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <Button variant="primary" onClick={openCreate}>
          + Create dark store
        </Button>
      </div>

      {stores.length === 0 ? (
        <EmptyState title={`No stores in "${tab}"`} />
      ) : (
        <div className={styles.storeGrid}>
          {stores.map((s) => (
            <button
              key={s.id}
              type="button"
              className={styles.storeCardBtn}
              data-selected={s.id === selected?.id}
              onClick={() => setSelectedId(s.id)}
            >
              <Card className={styles.storeCard}>
                <div className={styles.cardTop}>
                  <span className={styles.storeName}>{s.store}</span>
                  <Badge label={s.status.label} tone={s.status.tone} />
                </div>
                <div className={styles.cardMeta}>{s.manager}</div>
                <div className={styles.cardMeta}>{s.hours}</div>

                <div className={styles.capRow}>
                  <div className={styles.capBar}>
                    <div className={styles.capBarFill} style={{ width: `${Math.min(s.capacityPct, 100)}%` }} />
                  </div>
                  <span className={styles.capLabel}>{s.capacityPct}%</span>
                </div>

                <div className={styles.statRow}>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{s.activeOrders}</span>
                    <span className={styles.statLabel}>Active orders</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{s.pickers}</span>
                    <span className={styles.statLabel}>Pickers</span>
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

      {selected ? (
        <Card className={styles.detailStrip}>
          <div className={styles.detailHeader}>
            <div className={styles.detailTitle}>{selected.store}</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Badge label={selected.status.label} tone={selected.status.tone} />
              {selectedRecord ? (
                <>
                  <Button size="sm" variant="secondary" onClick={() => openEdit(selectedRecord._id)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(selectedRecord._id, selectedRecord.name)}
                    disabled={deleteMut.isPending}
                  >
                    Delete
                  </Button>
                </>
              ) : null}
            </div>
          </div>
          <div className={styles.detailFields}>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Manager</span>
              <span className={styles.fieldValue}>{selected.manager}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Hours</span>
              <span className={styles.fieldValue}>{selected.hours}</span>
            </div>
            {selectedRecord ? (
              <>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Service radius</span>
                  <span className={styles.fieldValue}>{selectedRecord.serviceRadius} km</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Location</span>
                  <span className={styles.fieldValue}>
                    {selectedRecord.location.coordinates[1].toFixed(4)},{" "}
                    {selectedRecord.location.coordinates[0].toFixed(4)}
                  </span>
                </div>
              </>
            ) : null}
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Capacity</span>
              <span className={styles.fieldValue}>{selected.capacityPct}%</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Active orders</span>
              <span className={styles.fieldValue}>{selected.activeOrders}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Pickers</span>
              <span className={styles.fieldValue}>{selected.pickers}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Inventory health</span>
              <span className={styles.fieldValue}>
                <Badge label={selected.inventory.label} tone={selected.inventory.tone} />
              </span>
            </div>
          </div>
        </Card>
      ) : null}

      <StoreEditorDialog open={editorOpen} onOpenChange={setEditorOpen} existing={editing} />
    </div>
  );
}
