import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Printer, Search } from "lucide-react";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { BarcodeLabel } from "@/components/barcode/BarcodeLabel";
import { barcodeService } from "@/services/catalog/barcodeService";
import { printBarcodeLabels } from "@/lib/printBarcodes";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import styles from "./ProductBarcodesPage.module.css";

export function ProductBarcodesPage() {
  const [searchInput, setSearchInput] = useState("");
  const [q, setQ] = useState("");
  const pushToast = useUiStore((s) => s.pushToast);
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const canGenerate = can("barcodes", "create");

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
  });

  const items = list.data ?? [];
  const isLoading = ensure.isLoading || list.isLoading;
  const isError = ensure.isError || list.isError;
  const isFetching = ensure.isFetching || list.isFetching;

  function printItems(list: typeof items) {
    const opened = printBarcodeLabels(
      list.map((item) => ({ name: item.name, sku: item.sku, barcode: item.barcode, unit: item.unit })),
    );
    if (!opened) pushToast("Allow pop-ups to print barcode labels", "error");
  }

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="barcodes" />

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
          {list.data ? `${items.length.toLocaleString()} label${items.length === 1 ? "" : "s"}` : ""}
          {ensure.data && ensure.data.updated > 0 ? ` · ${ensure.data.updated} generated` : ""}
        </span>
        <Button
          size="sm"
          variant="secondary"
          disabled={isFetching}
          onClick={() => {
            void queryClient.invalidateQueries({ queryKey: ["product-barcodes"] });
            void list.refetch();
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

      {!isLoading && !isError && items.length === 0 ? (
        <EmptyState title={q ? `No products matching "${q}"` : "No products to label"} />
      ) : null}

      {!isLoading && !isError && items.length > 0 ? (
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
              <Button size="sm" variant="secondary" className={styles.printBtn} onClick={() => printItems([item])}>
                <Printer size={13} /> Print
              </Button>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
