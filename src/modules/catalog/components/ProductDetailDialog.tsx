import { Printer, Pencil } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { BarcodeLabel } from "@/components/barcode/BarcodeLabel";
import { printBarcodeLabels } from "@/lib/printBarcodes";
import { useUiStore } from "@/store/uiStore";
import type { CatalogProduct } from "@/types/catalog";
import styles from "./ProductDetailDialog.module.css";

interface Props {
  product: CatalogProduct | null;
  onOpenChange: (open: boolean) => void;
  onEdit?: () => void;
}

export function ProductDetailDialog({ product, onOpenChange, onEdit }: Props) {
  const pushToast = useUiStore((s) => s.pushToast);
  const code = product?.barcode?.trim() || "";

  function printLabel() {
    if (!product) return;
    const opened = printBarcodeLabels([
      { name: product.name, sku: product.sku, barcode: code, unit: product.unit },
    ]);
    if (!opened) pushToast("Allow pop-ups to print this barcode", "error");
  }

  return (
    <Dialog
      open={Boolean(product)}
      onOpenChange={onOpenChange}
      title={product?.name ?? "Product"}
      description={product ? `${product.sku} · ${product.category}` : undefined}
      footer={
        <>
          {onEdit ? (
            <Button size="sm" variant="secondary" onClick={onEdit}>
              <Pencil size={13} /> Edit
            </Button>
          ) : null}
          <Button size="sm" variant="primary" onClick={printLabel} disabled={!code}>
            <Printer size={13} /> Print barcode
          </Button>
        </>
      }
    >
      {product ? (
        <div className={styles.body}>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt="" className={styles.image} />
          ) : null}
          <div className={styles.metaRow}>
            <Badge label={product.status.label} tone={product.status.tone} />
            <span>{product.unit}</span>
            <span>MRP {product.mrp}</span>
            <span>Selling {product.selling}</span>
            <span>Stock {product.storesLive}</span>
          </div>
          <div className={styles.location}>
            {(
              [
                ["Aisle", product.aisle],
                ["Rack", product.rack],
                ["Shelf", product.shelf],
                ["Bin", product.bin],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className={styles.locCell}>
                <div className={styles.locLabel}>{label}</div>
                <div className={styles.locValue}>{value?.trim() || "—"}</div>
              </div>
            ))}
          </div>
          <div className={styles.label}>
            <BarcodeLabel value={code} />
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
