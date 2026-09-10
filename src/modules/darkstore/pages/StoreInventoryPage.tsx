import { useMemo, useState } from "react";
import { SEED_DS_INVENTORY } from "@/services/darkstore/storeInventorySeed";
import { useStoreInventory } from "@/modules/darkstore/hooks/useStoreInventory";
import { DARKSTORE_CONFIGS } from "@/services/workspace/data/darkstores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import styles from "./StoreInventoryPage.module.css";

const CONFIG = DARKSTORE_CONFIGS["store-inv"];
const TABS = CONFIG?.tabs ?? [];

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

export function StoreInventoryPage() {
  const [tab, setTab] = useState(TABS[0] ?? "All stores");
  const { data: apiInventory } = useStoreInventory();
  const allInventory = apiInventory && apiInventory.length > 0 ? apiInventory : SEED_DS_INVENTORY;
  // Build dynamic tabs from API data stores, fall back to config tabs
  const dynamicTabs = useMemo(() => {
    if (!apiInventory || apiInventory.length === 0) return TABS;
    const stores = [...new Set(apiInventory.map((r) => r.tab))];
    return stores.length > 0 ? stores : TABS;
  }, [apiInventory]);
  const rows = useMemo(() => allInventory.filter((r) => r.tab === tab || dynamicTabs[0] === tab), [tab, allInventory, dynamicTabs]);

  return (
    <div className={styles.wrap}>
      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="store-inv" /> : null}

      <div className={styles.tabs}>
        {dynamicTabs.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <Card className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Store</th>
                <th>Available</th>
                <th>Reserved</th>
                <th>Stock level</th>
                <th>Picked today</th>
                <th>Source</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className={styles.mono}>{row.sku}</td>
                  <td>{row.product}</td>
                  <td>{row.store}</td>
                  <td>{row.available}</td>
                  <td>{row.reserved}</td>
                  <td>
                    <AvailabilityBar available={row.available} reserved={row.reserved} />
                  </td>
                  <td>{row.pickedToday}</td>
                  <td className={styles.mono}>{row.source}</td>
                  <td>
                    <Badge label={row.status.label} tone={row.status.tone} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
