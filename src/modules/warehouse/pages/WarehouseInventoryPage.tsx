import { useMemo, useState } from "react";
import { useWarehouseInventory } from "@/modules/warehouse/hooks/useWarehouseInventory";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import styles from "./WarehouseInventoryPage.module.css";

const TABS = ["All SKUs", "Low stock", "Out of stock"];

function parseQty(value: string): number | null {
  if (value === "—" || value === "") return null;
  const n = Number(value.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function AvailabilityBar({ available, reserved }: { available: string; reserved: string }) {
  const avail = parseQty(available);
  const res = parseQty(reserved);
  if (avail === null || res === null || avail + res === 0) {
    return <span className={styles.barEmpty}>—</span>;
  }
  const total = avail + res;
  const availPct = Math.round((avail / total) * 100);
  return (
    <div className={styles.bar} title={`${avail} available · ${res} reserved`}>
      <div className={styles.barAvail} style={{ width: `${availPct}%` }} />
      <div className={styles.barReserved} style={{ width: `${100 - availPct}%` }} />
    </div>
  );
}

export function WarehouseInventoryPage() {
  const [tab, setTab] = useState(TABS[0] ?? "All SKUs");
  const connected = useOpsConnection();
  const { data: apiInventory = [], isLoading, isError, dataUpdatedAt } = useWarehouseInventory();
  const rows = useMemo(() => apiInventory.filter((row) => {
    if (tab === "Low stock") return row.status.label === "Low stock";
    if (tab === "Out of stock") return row.status.label === "Out of stock" || row.status.label === "Unavailable";
    return true;
  }), [tab, apiInventory]);

  return (
    <div className={styles.wrap}>
      <div className={styles.liveRow}>
        <span className={styles.livePill} data-live={connected}>
          {connected ? "Live stock" : "Refreshing every 10s"}
          {dataUpdatedAt ? ` · ${new Date(dataUpdatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : ""}
        </span>
        <span className={styles.liveHint}>Available is on-hand stock minus units reserved for open orders.</span>
      </div>
      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <Card className={styles.tableCard}>
        <div className={styles.tableScroll}>
          {isLoading ? (
            <p style={{ padding: "24px", color: "var(--mu)", fontSize: "13px" }}>Loading inventory…</p>
          ) : isError ? (
            <p style={{ padding: "24px", color: "var(--mu)", fontSize: "13px" }}>Couldn't load warehouse stock.</p>
          ) : rows.length === 0 ? (
            <p style={{ padding: "24px", color: "var(--mu)", fontSize: "13px" }}>No live stock for this tab.</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Batch</th>
                  <th>Expiry</th>
                  <th>Available</th>
                  <th>Reserved</th>
                  <th>Stock level</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className={styles.mono}>{row.sku}</td>
                    <td>{row.product}</td>
                    <td className={styles.mono}>{row.batch}</td>
                    <td>{row.expiry}</td>
                    <td>{row.available}</td>
                    <td>{row.reserved}</td>
                    <td>
                      <AvailabilityBar available={row.available} reserved={row.reserved} />
                    </td>
                    <td>{row.location}</td>
                    <td>
                      <Badge label={row.status.label} tone={row.status.tone} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
