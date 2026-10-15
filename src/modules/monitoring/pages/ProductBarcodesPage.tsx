import { memo, useCallback, useEffect, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Printer, Search } from "lucide-react";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { BarcodeLabel } from "@/components/barcode/BarcodeLabel";
import { barcodeService, type ProductBarcodeItem } from "@/services/catalog/barcodeService";
import { printBarcodeLabels } from "@/lib/printBarcodes";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import styles from "./ProductBarcodesPage.module.css";

const SEARCH_DELAY_MS = 300;

export function ProductBarcodesPage() {
  const [searchInput, setSearchInput] = useState("");
  const [q, setQ] = useState("");
  const pushToast = useUiStore((s) => s.pushToast);
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const canGenerate = can("barcodes", "create");
  const connected = useOpsConnection();

  useEffect(() => {
    const next = searchInput.trim();
    if (next === q) return;
    const timer = setTimeout(() => setQ(next), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchInput, q]);

  const ensure = useQuery({
    queryKey: ["product-barcodes-ensure-upca"],
    queryFn: () => barcodeService.ensure(),
    staleTime: Infinity,
    enabled: canGenerate,
  });

  const list = useQuery({
    queryKey: ["product-barcodes", q],
    queryFn: () => barcodeService.list({ q }),
    enabled: !canGenerate || ensure.isSuccess,
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchInterval: connected ? 30_000 : 15_000,
  });

  const items = list.data ?? [];
  const isLoading = ensure.isLoading || list.isLoading;
  const isError = ensure.isError || list.isError;
  const isFetching = ensure.isFetching || list.isFetching;
  const searching = searchInput.trim() !== q || (list.isPlaceholderData && list.isFetching);

  const printItems = useCallback(
    (rows: ProductBarcodeItem[]) => {
      const opened = printBarcodeLabels(
        rows.map((item) => ({ name: item.name, sku: item.sku, barcode: item.barcode, unit: item.unit })),
      );
      if (!opened) pushToast("Allow pop-ups to print barcode labels", "error");
    },
    [pushToast],
  );

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="barcodes" />

      <LiveBar
        connected={connected}
        updatedAt={list.dataUpdatedAt || undefined}
        hint="Labels update as products are added, renamed or re-coded"
      />

      <div className={styles.toolbar}>
        <form
          className={styles.searchWrap}
          onSubmit={(e) => {
            e.preventDefault();
            setQ(searchInput.trim());
          }}
        >
          <Search size={14} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            type="search"
            placeholder="Search by name, SKU, or barcode…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search products"
          />
        </form>
        <span className={styles.count}>
          {searching
            ? "Searching…"
            : list.data
              ? `${items.length.toLocaleString()} label${items.length === 1 ? "" : "s"}`
              : ""}
          {ensure.data && ensure.data.updated > 0 ? ` · ${ensure.data.updated} generated` : ""}
        </span>
        <Button
          size="sm"
          variant="secondary"
          disabled={isFetching}
          onClick={() => {
            void queryClient.invalidateQueries({ queryKey: ["product-barcodes"] });
          }}
        >
          Refresh
        </Button>
        <Button size="sm" variant="primary" disabled={items.length === 0} onClick={() => printItems(items)}>
          <Printer size={13} /> Print all
        </Button>
      </div>

      {isLoading && !isError ? <CardSkeleton /> : null}
      {isError ? <ErrorState message="Couldn't load product barcodes." onRetry={() => { void ensure.refetch(); void list.refetch(); }} /> : null}

      {!isLoading && !isError && !searching && items.length === 0 ? (
        <EmptyState title={q ? `No products matching "${q}"` : "No products to label"} />
      ) : null}

      {!isLoading && !isError && items.length > 0 ? <LabelGrid items={items} onPrint={printItems} /> : null}
    </div>
  );
}

/** Each label renders a barcode SVG; keep the grid out of the per-keystroke render. */
const LabelGrid = memo(function LabelGrid({
  items,
  onPrint,
}: {
  items: ProductBarcodeItem[];
  onPrint: (rows: ProductBarcodeItem[]) => void;
}) {
  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <Card key={item._id || item.sku} className={styles.labelCard}>
          <div className={styles.cardTop}>
            <span className={styles.sku}>{item.sku}</span>
            {item.status ? (
              <Badge
                label={item.status === "active" ? "Active" : item.status === "draft" ? "Draft" : "Inactive"}
                tone={item.status === "active" ? "green" : item.status === "draft" ? "amber" : "grey"}
              />
            ) : null}
          </div>
          <div className={styles.name} title={item.name}>
            {item.name}
          </div>
          <div className={styles.unit}>{item.unit ?? ""}</div>
          <div className={styles.barcodeSlot}>{item.barcode ? <BarcodeLabel value={item.barcode} /> : null}</div>
          <Button size="sm" variant="secondary" className={styles.printBtn} onClick={() => onPrint([item])}>
            <Printer size={13} /> Print
          </Button>
        </Card>
      ))}
    </div>
  );
});
