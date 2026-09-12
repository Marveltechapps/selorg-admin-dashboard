import { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Plus, Upload, Search, ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { useCatalogProductsPaged, useSetProductPublished, useCreateProduct, useBulkUpload, useGetProduct, useUpdateProduct } from "@/modules/catalog/hooks/useCatalog";
import { warehouseCreateService } from "@/services/warehouseCreate/warehouseCreateService";
import { warehouseInventoryService } from "@/services/warehouseInventory/warehouseInventoryService";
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

const PAGE_SIZE = 36;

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
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadResult, setUploadResult] = useState<BulkUploadResult | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [filterWarehouseId, setFilterWarehouseId] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedQ(searchInput.trim());
      setPage(1);
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchInput]);

  const { data: warehouseData } = useQuery({
    queryKey: ["warehouses-list"],
    queryFn: () => warehouseCreateService.list(),
    staleTime: 120_000,
  });
  const warehouses = (warehouseData?.data ?? []).filter((w) => w.type === "warehouse");

  const { data: paged, isLoading, isError, refetch } = useCatalogProductsPaged({
    page,
    limit: PAGE_SIZE,
    q: debouncedQ,
    warehouseId: filterWarehouseId || undefined,
  });
  const products = paged?.products ?? [];
  const setPublished = useSetProductPublished();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const bulkUpload = useBulkUpload();
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canEdit = can("catalog", "edit");

  const { data: editProductData } = useGetProduct(editProductId);

  if (isLoading && !paged) return <CardSkeleton />;
  if (isError && !paged) return <ErrorState message="Couldn't load the catalog." onRetry={() => refetch()} />;

  function handleCreateProduct(input: AdminProductInput) {
    createProduct.mutate(input, {
      onSuccess: () => { pushToast(`${input.sku} created`, "success"); setProductModalOpen(false); },
      onError: (e) => pushToast((e as Error).message, "error"),
    });
  }

  function handleEditProduct(input: AdminProductInput) {
    if (!editProductId) return;
    const { warehouseStock, ...productFields } = input;
    updateProduct.mutate(
      { id: editProductId, input: productFields },
      {
        onSuccess: async () => {
          const rows = (warehouseStock ?? []).filter((r) => r.warehouseId);
          if (rows.length > 0) {
            try {
              const whInv = await warehouseInventoryService.list();
              await Promise.all(
                rows.map((row) => {
                  const existing = whInv.items.find(
                    (i) => String(i.warehouseId) === row.warehouseId && String(i.productId) === editProductId,
                  );
                  if (existing) {
                    return warehouseInventoryService.update(existing._id, { quantity: row.quantity });
                  }
                  return warehouseInventoryService.add({ warehouseId: row.warehouseId, productId: editProductId!, quantity: row.quantity });
                }),
              );
              queryClient.invalidateQueries({ queryKey: ["wh-inventory"] });
            } catch { /* non-fatal */ }
          }
          pushToast(`${input.sku} updated`, "success");
          setEditProductId(null);
          setProductModalOpen(false);
        },
        onError: (e) => pushToast((e as Error).message, "error"),
      },
    );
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
            <Button size="sm" variant="primary" onClick={() => { setEditProductId(null); setProductModalOpen(true); }}>
              <Plus size={13} /> New product
            </Button>
          </>
        ) : null}
      </div>

      {tab === "Products" ? (
        <>
          <div className={styles.searchRow}>
            <div className={styles.searchWrap}>
              <Search size={14} className={styles.searchIcon} />
              <input
                className={styles.searchInput}
                type="search"
                placeholder="Search by name, SKU, or brand…"
                value={searchInput}
                onChange={(e) => { setSearchInput(e.target.value); setPage(1); }}
              />
            </div>
            {warehouses.length > 0 && (
              <select
                className={styles.warehouseFilter}
                value={filterWarehouseId}
                onChange={(e) => { setFilterWarehouseId(e.target.value); setPage(1); }}
                aria-label="Filter by warehouse"
              >
                <option value="">All warehouses</option>
                {warehouses.map((w) => (
                  <option key={w._id} value={w._id}>{w.name} ({w.code})</option>
                ))}
              </select>
            )}
            {paged && (
              <span className={styles.resultCount}>
                {paged.total.toLocaleString()} product{paged.total !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {products.length === 0 ? (
          <EmptyState title={debouncedQ ? `No products matching "${debouncedQ}"` : "No products in the catalog"} />
        ) : (
          <>
          <div className={styles.productGrid}>
            {products.map((p) => {
              const isDraft = p.status.label === "Draft";
              return (
                <Card key={p.sku} className={styles.productCard}>
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className={styles.productImage} />
                  ) : (
                    <div className={styles.productImageFallback}>
                      {p.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                    </div>
                  )}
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
                      <span className={styles.priceLabel}>In stock</span>
                    </div>
                  </div>

                  {canEdit ? (
                    <div className={styles.actionRow}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <Button
                          size="sm"
                          variant={isDraft ? "primary" : "secondary"}
                          isLoading={setPublished.isPending && pendingSku === p.sku}
                          onClick={() => togglePublish(p.sku, isDraft)}
                        >
                          {isDraft ? <Eye size={13} /> : <EyeOff size={13} />}
                          {isDraft ? "Publish" : "Unpublish"}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => { setEditProductId(p._id); setProductModalOpen(true); }}
                          title="Edit product"
                        >
                          <Pencil size={13} />
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </div>

          {paged && paged.totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.pageBtn}
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft size={15} />
              </button>
              <span className={styles.pageInfo}>
                Page {paged.page} of {paged.totalPages}
              </span>
              <button
                type="button"
                className={styles.pageBtn}
                disabled={page >= paged.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          )}
          </>
        )}
        </>
      ) : (
        <SimpleTab tab={tab} />
      )}

      <ProductFormModal
        open={productModalOpen}
        onOpenChange={(o) => { setProductModalOpen(o); if (!o) setEditProductId(null); }}
        onSubmit={editProductId ? handleEditProduct : handleCreateProduct}
        isLoading={editProductId ? updateProduct.isPending : createProduct.isPending}
        editProduct={editProductId ? (editProductData ?? null) : null}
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
