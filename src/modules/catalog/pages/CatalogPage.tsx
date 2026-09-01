import { useState } from "react";
import { Eye, EyeOff, Plus, Upload } from "lucide-react";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { useCatalogProducts, useSetProductPublished, useCreateProduct, useBulkUpload } from "@/modules/catalog/hooks/useCatalog";
import { ProductFormModal } from "@/modules/catalog/components/ProductFormModal";
import { BulkUploadModal } from "@/modules/catalog/components/BulkUploadModal";
import { CATALOG_CONFIGS } from "@/services/workspace/data/catalog";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { WorkspaceCell } from "@/types/common";
import type { AdminProductInput } from "@/types/catalog";
import type { BulkUploadResult } from "@/services/catalog/catalogService";
import styles from "./CatalogPage.module.css";

const CONFIG = CATALOG_CONFIGS.catalog;
const TABS = CONFIG?.tabs ?? [];

function renderCell(cell: WorkspaceCell) {
  if (typeof cell === "string") return cell;
  return <Badge label={cell.label} tone={cell.tone} />;
}

/** Barcodes / Categories / Pricing / Availability don't call for anything more specific in the
 * design than the shared list layout, so they stay a simple table using the same transcribed
 * columns/rows the generic Workspace template used — only "Products" gets the bespoke card grid. */
function SimpleTab({ tab }: { tab: string }) {
  const columns = CONFIG?.columns ?? [];
  const rows = CONFIG?.rows[tab] ?? [];
  if (rows.length === 0) return <EmptyState title={`No data in "${tab}"`} />;
  return (
    <Card className={styles.tableCard}>
      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} className={j === 0 ? styles.mono : undefined}>
                    {renderCell(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function CatalogPage() {
  const [tab, setTab] = useState(TABS[0] ?? "Products");
  const [pendingSku, setPendingSku] = useState<string | undefined>(undefined);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadResult, setUploadResult] = useState<BulkUploadResult | undefined>(undefined);
  const { data: products, isLoading, isError, refetch } = useCatalogProducts();
  const setPublished = useSetProductPublished();
  const createProduct = useCreateProduct();
  const bulkUpload = useBulkUpload();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canEdit = can("catalog", "edit");

  if (isLoading) return <CardSkeleton />;
  if (isError || !products) return <ErrorState message="Couldn't load the catalog." onRetry={() => refetch()} />;

  function handleCreateProduct(input: AdminProductInput) {
    createProduct.mutate(input, {
      onSuccess: () => { pushToast(`${input.sku} created`, "success"); setProductModalOpen(false); },
      onError: (e) => pushToast((e as Error).message, "error"),
    });
  }

  function handleBulkUpload(file: File) {
    bulkUpload.mutate(file, {
      onSuccess: (result) => setUploadResult(result),
      onError: (e) => pushToast((e as Error).message, "error"),
    });
  }

  function togglePublish(sku: string, currentlyDraft: boolean) {
    setPendingSku(sku);
    setPublished.mutate(
      { sku, published: currentlyDraft },
      {
        onSuccess: () => pushToast(`${sku} ${currentlyDraft ? "published" : "unpublished"}`, "success"),
        onError: () => pushToast("Couldn't update product status", "error"),
        onSettled: () => setPendingSku(undefined),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="catalog" />

      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="catalog" /> : null}

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        {canEdit ? (
          <>
            <Button size="sm" variant="secondary" onClick={() => { setUploadResult(undefined); setUploadModalOpen(true); }}>
              <Upload size={13} /> Bulk upload
            </Button>
            <Button size="sm" variant="primary" onClick={() => setProductModalOpen(true)}>
              <Plus size={13} /> New product
            </Button>
          </>
        ) : null}
      </div>

      {tab === "Products" ? (
        products.length === 0 ? (
          <EmptyState title="No products in the catalog" />
        ) : (
          <div className={styles.productGrid}>
            {products.map((p) => {
              const isDraft = p.status.label === "Draft";
              return (
                <Card key={p.sku} className={styles.productCard}>
                  <div className={styles.cardTop}>
                    <span className={styles.sku}>{p.sku}</span>
                    <Badge label={p.status.label} tone={p.status.tone} />
                  </div>
                  <div className={styles.productName}>{p.name}</div>
                  <div className={styles.cardMeta}>
                    {p.category} · {p.unit}
                  </div>

                  <div className={styles.priceRow}>
                    <div className={styles.priceCell}>
                      <span className={styles.priceValue} data-strike>
                        {p.mrp}
                      </span>
                      <span className={styles.priceLabel}>MRP</span>
                    </div>
                    <div className={styles.priceCell}>
                      <span className={styles.priceValue}>{p.selling}</span>
                      <span className={styles.priceLabel}>Selling</span>
                    </div>
                    <div className={styles.priceCell}>
                      <span className={styles.priceValue}>{p.storesLive}</span>
                      <span className={styles.priceLabel}>Stores live</span>
                    </div>
                  </div>

                  {canEdit ? (
                    <div className={styles.actionRow}>
                      <Button
                        size="sm"
                        variant={isDraft ? "primary" : "secondary"}
                        isLoading={setPublished.isPending && pendingSku === p.sku}
                        onClick={() => togglePublish(p.sku, isDraft)}
                      >
                        {isDraft ? <Eye size={13} /> : <EyeOff size={13} />}
                        {isDraft ? "Publish" : "Unpublish"}
                      </Button>
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </div>
        )
      ) : (
        <SimpleTab tab={tab} />
      )}

      <ProductFormModal
        open={productModalOpen}
        onOpenChange={setProductModalOpen}
        onSubmit={handleCreateProduct}
        isLoading={createProduct.isPending}
      />

      <BulkUploadModal
        open={uploadModalOpen}
        onOpenChange={(o) => { setUploadModalOpen(o); if (!o) setUploadResult(undefined); }}
        onUpload={handleBulkUpload}
        isLoading={bulkUpload.isPending}
        result={uploadResult}
      />
    </div>
  );
}
