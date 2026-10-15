import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { darkStoreInventoryService } from "@/services/darkStoreInventory/darkStoreInventoryService";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { KpiStat } from "@/types/common";
import styles from "./StoreInventoryPage.module.css";

const ALL = "";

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

function updatedLabel(iso?: string): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function StoreInventoryPage() {
  const [storeId, setStoreId] = useState(ALL);
  const connected = useOpsConnection();

  const { data: storeRecords = [] } = useStoreRecords();

  const { data: inventoryData, isLoading, isError, dataUpdatedAt } = useQuery({
    queryKey: ["ds-inventory-all", storeId],
    queryFn: () => darkStoreInventoryService.live(storeId || undefined),
    staleTime: 0,
    refetchInterval: 10_000,
    refetchOnWindowFocus: true,
  });

  const items = inventoryData?.items ?? [];
  const live = inventoryData?.live;

  const storeNameById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of storeRecords) m[s._id] = s.name;
    return m;
  }, [storeRecords]);

  const visibleItems = items;

  // KPIs computed from live data
  const kpis: KpiStat[] = useMemo(() => {
    const totalSkus = live?.skus ?? items.length;
    const availableCount = live?.available ?? items.filter((i) => i.isAvailable && availableOf(i) > 0).length;
    const totalReserved = live?.reserved ?? items.reduce((s, i) => s + i.reservedQty, 0);
    const outOfStock = live?.outOfStock ?? items.filter((i) => availableOf(i) === 0).length;
    const lowStock = live?.lowStock ?? items.filter((i) => availableOf(i) > 0 && availableOf(i) <= i.lowStockThreshold).length;
    return [
      { value: totalSkus.toLocaleString(), label: "SKUs stocked" },
      { value: availableCount.toLocaleString(), label: "Available" },
      { value: totalReserved.toLocaleString(), label: "Reserved" },
      { value: String(outOfStock), label: "Out of stock", color: outOfStock > 0 ? "var(--red-tx)" : undefined },
      { value: String(lowStock), label: "Low stock", color: lowStock > 0 ? "var(--amber-tx, #92400e)" : undefined },
    ];
  }, [items, live]);

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="store-inv" />

      <div className={styles.liveRow}>
        <span className={styles.livePill} data-live={connected}>
          {connected ? "Live stock" : "Refreshing every 10s"}
          {dataUpdatedAt ? ` · ${new Date(dataUpdatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : ""}
        </span>
        <span className={styles.liveHint}>On-hand and reserved quantities. Unused master-sheet rows with zero stock stay off this list.</span>
      </div>

      <div className={styles.tabs}>
        <button type="button" className={styles.tabChip} data-active={storeId === ALL} onClick={() => setStoreId(ALL)}>
          All stores
        </button>
        {storeRecords.map((store) => (
          <button
            key={store._id}
            type="button"
            className={styles.tabChip}
            data-active={storeId === store._id}
            onClick={() => setStoreId(store._id)}
          >
            {store.name}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className={styles.emptyMsg}>Loading inventory…</p>
      ) : isError ? (
        <p className={styles.errorMsg}>Failed to load inventory.</p>
      ) : visibleItems.length === 0 ? (
        <EmptyState title="No live stock" description="Quantities show up here when a store receives, reserves, or sells a product." />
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
                  <th>Updated</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => {
                  const storeName = item.store?.name ?? storeNameById[String(item.storeId)] ?? "—";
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
                      <td className={styles.updated}>{updatedLabel(item.updatedAt)}</td>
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
