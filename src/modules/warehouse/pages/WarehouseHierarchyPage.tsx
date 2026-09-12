import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useWarehouseZones } from "@/modules/warehouse/hooks/useWarehouseHierarchy";
import { Card } from "@/components/ui/Card";
import styles from "./WarehouseHierarchyPage.module.css";

export function WarehouseHierarchyPage() {
  const { data: zones = [], isLoading } = useWarehouseZones();

  const [expandedZone, setExpandedZone] = useState<string | undefined>(undefined);
  const [selectedRackId, setSelectedRackId] = useState<string | undefined>(undefined);

  const selectedZone = zones.find((z) => z.racks.some((r) => r.id === selectedRackId)) ?? zones[0];
  const selectedRack = selectedZone?.racks.find((r) => r.id === selectedRackId) ?? selectedZone?.racks[0];

  if (isLoading) {
    return <div className={styles.wrap}><p className={styles.noBinDetail}>Loading warehouse data…</p></div>;
  }

  if (zones.length === 0) {
    return <div className={styles.wrap}><p className={styles.noBinDetail}>No warehouse zone data available.</p></div>;
  }

  return (
    <div className={styles.wrap}>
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

              <p className={styles.noBinDetail}>Select a rack to view bin-level detail.</p>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
