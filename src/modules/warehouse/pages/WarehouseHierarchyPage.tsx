import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { WH_TREE, BIN_DETAIL } from "@/services/warehouse/warehouseTreeSeed";
import { WAREHOUSE_CONFIGS } from "@/services/workspace/data/warehouse";
import { useWarehouseZones } from "@/modules/warehouse/hooks/useWarehouseHierarchy";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Badge as BadgeType } from "@/types/common";
import styles from "./WarehouseHierarchyPage.module.css";

const CONFIG = WAREHOUSE_CONFIGS.wh;
const RECENT_MOVES = (CONFIG?.rows.Activity ?? []).slice(0, 5);

export function WarehouseHierarchyPage() {
  const { data: apiZones } = useWarehouseZones();

  // Use real API zone data when available, otherwise fall back to seed
  const zones = apiZones && apiZones.length > 0 ? apiZones : WH_TREE;

  const [expandedZone, setExpandedZone] = useState(zones[0]?.zone);
  const [selectedRackId, setSelectedRackId] = useState(zones[0]?.racks[0]?.id);

  const selectedZone = zones.find((z) => z.racks.some((r) => r.id === selectedRackId)) ?? zones[0];
  const selectedRack = selectedZone?.racks.find((r) => r.id === selectedRackId) ?? selectedZone?.racks[0];
  const binItems = selectedRack ? (BIN_DETAIL[selectedRack.id] ?? []) : [];

  return (
    <div className={styles.wrap}>
      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="wh" /> : null}

      <div className={styles.breadcrumb}>
        WH-01 Bommasandra
        {selectedZone ? <span> › {selectedZone.zone}</span> : null}
        {selectedRack ? <span> › Rack {selectedRack.id}</span> : null}
      </div>

      <div className={styles.board}>
        <Card className={styles.zoneList}>
          {zones.map((zone) => {
            const pct = zone.cap > 0 ? Math.round((zone.used / zone.cap) * 100) : 0;
            const isExpanded = zone.zone === expandedZone;
            return (
              <div key={zone.zone} className={styles.zoneBlock}>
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
                      {zone.used} / {zone.cap} bins used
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
                          data-selected={rack.id === selectedRackId}
                          onClick={() => setSelectedRackId(rack.id)}
                        >
                          <span className={styles.rackId}>{rack.id}</span>
                          <span className={styles.rackNote}>{rack.note}</span>
                          <span className={styles.rackMeta}>
                            {rack.used}/{rack.bins} bins · {rack.skus} SKUs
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
                    Rack {selectedRack.id} · {selectedZone.zone}
                  </div>
                  <div className={styles.rackDetailMeta}>{selectedRack.note}</div>
                </div>
              </div>

              <div className={styles.rackStatsGrid}>
                {[
                  { l: "Bins", v: String(selectedRack.bins) },
                  { l: "Occupied", v: String(selectedRack.used) },
                  { l: "Free", v: String(selectedRack.bins - selectedRack.used) },
                  { l: "Distinct SKUs", v: String(selectedRack.skus) },
                  { l: "Fill", v: `${selectedRack.bins > 0 ? Math.round((selectedRack.used / selectedRack.bins) * 100) : 0}%` },
                  { l: "Zone", v: selectedZone.zone },
                ].map((stat) => (
                  <div key={stat.l} className={styles.rackStatCell}>
                    <span className={styles.rackStatValue}>{stat.v}</span>
                    <span className={styles.rackStatLabel}>{stat.l}</span>
                  </div>
                ))}
              </div>

              <div className={styles.binGrid}>
                {Array.from({ length: selectedRack.bins }).map((_, i) => (
                  <div key={i} className={styles.binCell} data-filled={i < selectedRack.used} />
                ))}
              </div>

              {binItems.length > 0 ? (
                <div className={styles.binTableScroll}>
                  <table className={styles.binTable}>
                    <thead>
                      <tr>
                        <th>SKU</th>
                        <th>Name</th>
                        <th>Batch</th>
                        <th>Expiry</th>
                        <th>Qty</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {binItems.map((item) => (
                        <tr key={item.sku}>
                          <td>{item.sku}</td>
                          <td>{item.name}</td>
                          <td>{item.batch}</td>
                          <td>{item.expiry}</td>
                          <td>{item.qty}</td>
                          <td>{item.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className={styles.noBinDetail}>No bin-level detail captured for this rack yet.</p>
              )}
            </Card>
          ) : null}

          <Card className={styles.movesCard}>
            <div className={styles.movesTitle}>Recent moves</div>
            <div className={styles.movesList}>
              {RECENT_MOVES.map((row, i) => {
                const [ref, type, counterparty, items, , status, updated] = row;
                return (
                  <div key={i} className={styles.moveRow}>
                    <div className={styles.moveMain}>
                      <span className={styles.moveRef}>{ref as string}</span>
                      <span className={styles.moveType}>
                        {type as string} · {counterparty as string}
                      </span>
                    </div>
                    <div className={styles.moveEnd}>
                      <Badge label={(status as BadgeType).label} tone={(status as BadgeType).tone} />
                      <span className={styles.moveItems}>{items as string}</span>
                      <span className={styles.moveUpdated}>{updated as string}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
