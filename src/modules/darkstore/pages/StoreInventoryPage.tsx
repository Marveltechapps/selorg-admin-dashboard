import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { darkStoreInventoryService } from "@/services/darkStoreInventory/darkStoreInventoryService";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { KpiStat } from "@/types/common";
import styles from "./StoreInventoryPage.module.css";

const ALL = "All stores";

/** `quantity` is stock on hand; units in open orders are held in `reservedQty` until picked. */
const availableOf = (i: { quantity: number; reservedQty: number }) => Math.max(0, i.quantity - i.reservedQty);

function AvailabilityBar({ qty, reserved }: { qty: number; reserved: number }) {
  if (qty === 0) return <span className={styles.barEmpty}>—</span>;
  const available = Math.max(0, qty - reserved);
  const availPct = Math.round((available / qty) * 100);
  return (
    <div className={styles.bar} title={`${available} available · ${Math.min(reserved, qty)} reserved for open orders`}>
      <div className={styles.barAvail} style={{ width: `${availPct}%` }} />
      <div className={styles.barReserved} style={{ width: `${100 - availPct}%` }} />
    </div>
  );
}

function statusFor(qty: number, threshold: number, isAvailable: boolean): { label: string; tone: "green" | "amber" | "red" | "grey" } {
  if (!isAvailable) return { label: "Unavailable", tone: "grey" };
  if (qty === 0) return { label: "Out of stock", tone: "red" };
  if (qty <= threshold) return { label: "Low stock", tone: "amber" };
  return { label: "In stock", tone: "green" };
}

export function StoreInventoryPage() {
  const [tab, setTab] = useState(ALL);

  const { data: storeRecords = [] } = useStoreRecords();

  // Fetch all inventory (no storeId filter — get full picture)
  const { data: inventoryData, isLoading, isError } = useQuery({
    queryKey: ["ds-inventory-all"],
    queryFn: () => darkStoreInventoryService.list(),
    staleTime: 30_000,
  });

  const items = inventoryData?.items ?? [];

  // Build storeId → name map
  const storeNameById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of storeRecords) m[s._id] = s.name;
    return m;
  }, [storeRecords]);

  // Unique store tabs
  const storeTabs = useMemo(() => {
    const names = [...new Set(items.map((i) => storeNameById[String(i.storeId)] ?? String(i.storeId)))];
    return names.filter(Boolean);
  }, [items, storeNameById]);

  const tabs = [ALL, ...storeTabs];

  // Filtered rows for selected tab
  const visibleItems = useMemo(() => {
    if (tab === ALL) return items;
    return items.filter((i) => (storeNameById[String(i.storeId)] ?? String(i.storeId)) === tab);
  }, [tab, items, storeNameById]);

  // KPIs computed from live data
  const kpis: KpiStat[] = useMemo(() => {
    const totalSkus = items.length;
    const availableCount = items.filter((i) => i.isAvailable && availableOf(i) > 0).length;
    const totalReserved = items.reduce((s, i) => s + i.reservedQty, 0);
    const outOfStock = items.filter((i) => availableOf(i) === 0).length;
    const lowStock = items.filter((i) => availableOf(i) > 0 && availableOf(i) <= i.lowStockThreshold).length;
    return [
      { value: totalSkus.toLocaleString(), label: "SKUs stocked" },
      { value: availableCount.toLocaleString(), label: "Available" },
      { value: totalReserved.toLocaleString(), label: "Reserved" },
      { value: String(outOfStock), label: "Out of stock", color: outOfStock > 0 ? "var(--red-tx)" : undefined },
      { value: String(lowStock), label: "Low stock", color: lowStock > 0 ? "var(--amber-tx, #92400e)" : undefined },
    ];
  }, [items]);

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="store-inv" />

      <div className={styles.tabs}>
        {tabs.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className={styles.emptyMsg}>Loading inventory…</p>
      ) : isError ? (
        <p className={styles.errorMsg}>Failed to load inventory.</p>
      ) : visibleItems.length === 0 ? (
        <EmptyState title="No inventory records" description="Add products to a dark store to see them here." />
      ) : (
        <Card className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Store</th>
                  <th>Qty on hand</th>
                  <th>Reserved</th>
                  <th>Available</th>
                  <th>Stock level</th>
                  <th>Low stock at</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => {
                  const storeName = storeNameById[String(item.storeId)] ?? String(item.storeId);
                  const st = statusFor(availableOf(item), item.lowStockThreshold, item.isAvailable);
                  return (
                    <tr key={item._id}>
                      <td className={styles.mono}>{item.product?.sku ?? "—"}</td>
                      <td>{item.product?.name ?? "Unknown product"}</td>
                      <td>{storeName}</td>
                      <td className={styles.mono}>{item.quantity}</td>
                      <td className={styles.mono}>{item.reservedQty}</td>
                      <td className={styles.mono}>{availableOf(item)}</td>
                      <td>
                        <AvailabilityBar qty={item.quantity} reserved={item.reservedQty} />
                      </td>
                      <td className={styles.mono}>{item.lowStockThreshold}</td>
                      <td>
                        <Badge label={st.label} tone={st.tone} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
