import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useWarehouseZones } from "@/modules/warehouse/hooks/useWarehouseHierarchy";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { WhStockItem } from "@/types/warehouse";
import styles from "./WarehouseHierarchyPage.module.css";

export function WarehouseHierarchyPage() {
  const [warehouseId, setWarehouseId] = useState("");
  const [query, setQuery] = useState("");
  const { data, isLoading, isError, refetch, dataUpdatedAt } = useWarehouseZones(warehouseId || undefined);
  const connected = useOpsConnection();
  const zones = data?.zones ?? [];
  const warehouses = data?.warehouses ?? [];
  const live = data?.live;

  const [expandedZone, setExpandedZone] = useState<string | undefined>(undefined);
  const [selectedKey, setSelectedKey] = useState("");

  const selectedZone = zones.find((zone) => zone.racks.some((rack) => `${zone.zone}::${rack.id}` === selectedKey)) ?? zones[0];
  const selectedRack = selectedZone?.racks.find((rack) => `${selectedZone.zone}::${rack.id}` === selectedKey) ?? selectedZone?.racks[0];
  const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === warehouseId);
  const updatedLabel = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "";

  const visibleItems = useMemo(() => {
    const items = selectedRack?.items ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) => `${item.sku} ${item.name} ${item.status}`.toLowerCase().includes(needle));
  }, [selectedRack, query]);

  return (
    <div className={styles.wrap}>
      <div className={styles.filterBar}>
        <select
          className={styles.filterSelect}
          value={warehouseId}
          onChange={(event) => {
            setWarehouseId(event.target.value);
            setExpandedZone(undefined);
            setSelectedKey("");
            setQuery("");
          }}
        >
          <option value="">All warehouses</option>
          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>
              {warehouse.name} ({warehouse.code})
            </option>
          ))}
        </select>
        <span className={styles.livePill} data-live={connected ? "true" : "false"}>
          {connected ? "Live" : "Refreshing"}{updatedLabel ? ` · ${updatedLabel}` : ""}
        </span>
      </div>

      <p className={styles.summaryLine}>
        {live ? `${live.skus} SKUs · ${live.units.toLocaleString()} units · ${live.reserved.toLocaleString()} reserved · ${live.lowStock} low · ${live.outOfStock} out` : "Loading live stock…"}
      </p>

      <div className={styles.breadcrumb}>
        {selectedWarehouse ? `${selectedWarehouse.name} (${selectedWarehouse.code})` : "All warehouses"}
        {selectedZone ? <span> › {selectedZone.zone}</span> : null}
        {selectedRack ? <span> › {selectedRack.id}</span> : null}
      </div>

      {isLoading ? (
        <p className={styles.noBinDetail}>Loading warehouse stock…</p>
      ) : isError ? (
        <div className={styles.errorCard}>
          <p>Couldn't load the central warehouse.</p>
          <Button size="sm" variant="secondary" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : zones.length === 0 ? (
        <p className={styles.noBinDetail}>No live stock for this warehouse yet.</p>
      ) : (
        <div className={styles.board}>
          <Card className={styles.zoneList}>
            {zones.map((zone) => {
              const pct = zone.cap > 0 ? Math.round((zone.used / zone.cap) * 100) : 0;
              const isExpanded = zone.zone === expandedZone;
              return (
                <div key={`${zone.warehouseId ?? ""}-${zone.zone}`} className={styles.zoneBlock}>
                  <button
                    type="button"
                    className={styles.zoneHeader}
                    onClick={() => setExpandedZone(isExpanded ? undefined : zone.zone)}
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <div className={styles.zoneHeaderBody}>
                      <div className={styles.zoneTop}>
                        <span className={styles.zoneName}>{zone.zone}</span>
                        <span className={styles.zonePct} data-tone={pct >= 90 ? "amber" : undefined}>
                          {pct}%
                        </span>
                      </div>
                      <div className={styles.zoneDesc}>{zone.desc}</div>
                      <div className={styles.capBar}>
                        <div className={styles.capBarFill} style={{ width: `${Math.min(pct, 100)}%` }} />
                      </div>
                      <div className={styles.zoneCap}>
                        {zone.used} / {zone.cap} in use
                      </div>
                    </div>
                  </button>
                  {isExpanded ? (
                    <div className={styles.rackList}>
                      {zone.racks.map((rack) => {
                        const rackPct = rack.bins > 0 ? Math.round((rack.used / rack.bins) * 100) : 0;
                        return (
                          <button
                            key={rack.id}
                            type="button"
                            className={styles.rackRow}
                            data-selected={`${zone.zone}::${rack.id}` === `${selectedZone?.zone}::${selectedRack?.id}`}
                            onClick={() => {
                              setSelectedKey(`${zone.zone}::${rack.id}`);
                              setQuery("");
                            }}
                          >
                            <span className={styles.rackId}>{rack.id}</span>
                            <span className={styles.rackNote}>{rack.note}</span>
                            <span className={styles.rackMeta}>
                              {rack.used}/{rack.bins} · {rack.skus} SKUs
                            </span>
                            <span className={styles.rackPct} data-tone={rackPct >= 90 ? "amber" : undefined}>
                              {rackPct}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </Card>

          <div className={styles.detailCol}>
            {selectedRack && selectedZone ? (
              <Card className={styles.rackDetail}>
                <div className={styles.rackDetailHeader}>
                  <div>
                    <div className={styles.rackDetailTitle}>
                      {selectedRack.id} · {selectedZone.zone}
                    </div>
                    <div className={styles.rackDetailMeta}>{selectedRack.note}</div>
                  </div>
                </div>

                <div className={styles.rackStatsGrid}>
                  {[
                    { l: "SKUs", v: String(selectedRack.skus) },
                    { l: "In this group", v: String(selectedRack.used) },
                    { l: "Listed", v: String(selectedRack.bins) },
                    { l: "Showing", v: String(visibleItems.length) },
                    { l: "Fill", v: `${selectedRack.bins > 0 ? Math.round((selectedRack.used / selectedRack.bins) * 100) : 0}%` },
                    { l: "Warehouse", v: selectedZone.warehouseCode || "—" },
                  ].map((stat) => (
                    <div key={stat.l} className={styles.rackStatCell}>
                      <span className={styles.rackStatValue}>{stat.v}</span>
                      <span className={styles.rackStatLabel}>{stat.l}</span>
                    </div>
                  ))}
                </div>

                <input
                  className={styles.search}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filter SKU or product"
                />

                {visibleItems.length > 0 ? (
                  <div className={styles.itemList}>
                    {visibleItems.map((item) => (
                      <ItemRow key={`${item.sku}-${item.status}`} item={item} />
                    ))}
                  </div>
                ) : (
                  <p className={styles.noBinDetail}>No SKUs match this rack.</p>
                )}
              </Card>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function ItemRow({ item }: { item: WhStockItem }) {
  return (
    <div className={styles.itemRow}>
      <span className={styles.itemSku}>{item.sku || "—"}</span>
      <span className={styles.itemName}>{item.name}</span>
      <span className={styles.itemQty}>{item.qty.toLocaleString()}</span>
      <span className={styles.itemStatus} data-status={item.status}>{item.status}</span>
    </div>
  );
}
