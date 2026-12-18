import { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Plus, Upload, Search, ChevronLeft, ChevronRight, Pencil, Printer, Trash2 } from "lucide-react";
import { useCatalogProductsPaged, useSetProductPublished, useCreateProduct, useBulkUpload, useGetProduct, useUpdateProduct, useDeleteProduct } from "@/modules/catalog/hooks/useCatalog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { warehouseCreateService } from "@/services/warehouseCreate/warehouseCreateService";
import { ProductFormModal } from "@/modules/catalog/components/ProductFormModal";
import { ProductDetailDialog } from "@/modules/catalog/components/ProductDetailDialog";
import { BarcodeLabel } from "@/components/barcode/BarcodeLabel";
import { barcodeService } from "@/services/catalog/barcodeService";
import { printBarcodeLabels } from "@/lib/printBarcodes";
import { BulkUploadModal } from "@/modules/catalog/components/BulkUploadModal";
import { BulkStockLoadButton } from "@/modules/catalog/components/BulkStockLoadModal";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { AdminProductInput, CatalogProduct } from "@/types/catalog";
import type { BulkUploadResult } from "@/services/catalog/catalogService";
import styles from "./CatalogPage.module.css";

const PAGE_SIZE = 36;
let catalogRefreshedAfterBarcodeEnsure = false;

export function CatalogPage() {
  const [pendingSku, setPendingSku] = useState<string | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<CatalogProduct | null>(null);
  const deleteProduct = useDeleteProduct();
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadResult, setUploadResult] = useState<BulkUploadResult | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState(() => new URLSearchParams(window.location.search).get("q") ?? "");
  const [debouncedQ, setDebouncedQ] = useState(() => (new URLSearchParams(window.location.search).get("q") ?? "").trim());
  const [filterWarehouseId, setFilterWarehouseId] = useState("");
  const [detailProduct, setDetailProduct] = useState<CatalogProduct | null>(null);
  const [printing, setPrinting] = useState(false);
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

  const { data: paged, isLoading, isFetching, isError, refetch } = useCatalogProductsPaged({
    page,
    limit: PAGE_SIZE,
    q: debouncedQ,
    warehouseId: filterWarehouseId || undefined,
  });
  const products = paged?.products ?? [];

  // Global search links here as /catalog?q=<sku>&product=<id>: filter to it, then open its detail.
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedQ = searchParams.get("q");
  const linkedProduct = searchParams.get("product");
  useEffect(() => {
    if (linkedQ !== null) setSearchInput(linkedQ);
  }, [linkedQ]);
  useEffect(() => {
    if (!linkedProduct || isFetching || (linkedQ !== null && debouncedQ !== linkedQ.trim())) return;
    const hit = products.find((p) => p._id === linkedProduct);
    if (hit) setDetailProduct(hit);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("product");
      next.delete("q");
      return next;
    }, { replace: true });
  }, [linkedProduct, linkedQ, debouncedQ, isFetching, products, setSearchParams]);

  const setPublished = useSetProductPublished();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const bulkUpload = useBulkUpload();
  const queryClient = useQueryClient();
  const ensureBarcodes = useQuery({
    queryKey: ["product-barcodes-ensure-upca"],
    queryFn: () => barcodeService.ensure(),
    staleTime: Infinity,
  });

  useEffect(() => {
    if (catalogRefreshedAfterBarcodeEnsure) return;
    if ((ensureBarcodes.data?.updated ?? 0) > 0) {
      catalogRefreshedAfterBarcodeEnsure = true;
      void queryClient.invalidateQueries({ queryKey: ["catalog-products"] });
    }
  }, [ensureBarcodes.data, queryClient]);

  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canEdit = can("catalog", "edit");
  const canCreate = can("catalog", "create");
  const canDelete = can("catalog", "delete");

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
    updateProduct.mutate(
      { id: editProductId, input },
      {
        onSuccess: () => {
          if (input.warehouseStock?.some((r) => r.warehouseId)) {
            queryClient.invalidateQueries({ queryKey: ["wh-inventory"] });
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

  async function printMatchingBarcodes() {
    setPrinting(true);
    try {
      await barcodeService.ensure();
      const items = await barcodeService.list({ q: debouncedQ, warehouseId: filterWarehouseId || undefined });
      const opened = printBarcodeLabels(
        items.map((item) => ({ name: item.name, sku: item.sku, barcode: item.barcode, unit: item.unit })),
      );
      if (!opened) pushToast(items.length === 0 ? "No products to print" : "Allow pop-ups to print barcode labels", "error");
    } catch (e) {
      pushToast((e as Error).message, "error");
    } finally {
      setPrinting(false);
    }
  }

  function togglePublish(productId: string, currentlyDraft: boolean) {
    if (!productId) {
      pushToast("This product cannot be published until it has an id", "error");
      return;
    }
    setPendingSku(productId);
    setPublished.mutate(
      { productId, published: currentlyDraft },
      {
        onSuccess: () => pushToast(currentlyDraft ? "Product published" : "Product unpublished", "success"),
        onError: () => pushToast("Couldn't update product status", "error"),
        onSettled: () => setPendingSku(undefined),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId="catalog"
        kpis={[
          { value: paged ? paged.total.toLocaleString() : "—", label: "Products" },
          { value: String(products.filter((p) => p.status.label === "Active").length), label: "Active on this page" },
          { value: String(products.filter((p) => p.status.label === "Draft").length), label: "Draft on this page" },
          { value: String(products.filter((p) => p.status.label === "Inactive").length), label: "Inactive on this page" },
        ]}
      />

      <div className={styles.tabs}>
        <div className={styles.tabsSpacer} />
        <Button size="sm" variant="secondary" isLoading={printing} onClick={() => void printMatchingBarcodes()}>
          <Printer size={13} /> Print barcodes
        </Button>
        {canEdit ? (
          <BulkStockLoadButton
            initialQuery={debouncedQ}
            initialWarehouseId={filterWarehouseId}
            pageProducts={products.map((product) => ({ id: product._id, name: product.name, sku: product.sku }))}
          />
        ) : null}
        {canCreate ? (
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
                  {p.barcode ? (
                    <div className={styles.barcode}>
                      <BarcodeLabel value={p.barcode} compact />
                    </div>
                  ) : null}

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

                  <div className={styles.actionRow}>
                    <Button size="sm" variant="secondary" onClick={() => setDetailProduct(p)}>
                      Details
                    </Button>
                  {canEdit || canDelete ? (
                      <div className={styles.actionGroup}>
                        {canEdit ? (
                        <>
                        <Button
                          size="sm"
                          variant={isDraft ? "primary" : "secondary"}
                          isLoading={setPublished.isPending && pendingSku === p._id}
                          onClick={() => togglePublish(p._id, isDraft)}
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
                        </>
                        ) : null}
                        {canDelete ? (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setPendingDelete(p)}
                          title="Delete product"
                        >
                          <Trash2 size={13} />
                        </Button>
                        ) : null}
                      </div>
                  ) : null}
                  </div>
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

      <ProductDetailDialog
        product={detailProduct}
        onOpenChange={(open) => { if (!open) setDetailProduct(null); }}
        onEdit={canEdit && detailProduct ? () => {
          setEditProductId(detailProduct._id);
          setDetailProduct(null);
          setProductModalOpen(true);
        } : undefined}
      />

      <ProductFormModal
        open={productModalOpen}
        onOpenChange={(o) => { setProductModalOpen(o); if (!o) setEditProductId(null); }}
        onSubmit={editProductId ? handleEditProduct : handleCreateProduct}
        isLoading={editProductId ? updateProduct.isPending : createProduct.isPending}
        editProduct={editProductId ? (editProductData ?? null) : null}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={`Delete ${pendingDelete?.name ?? "this product"}?`}
        description="This removes the product from the catalog."
        confirmLabel="Delete product"
        tone="danger"
        isLoading={deleteProduct.isPending}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteProduct.mutate(pendingDelete._id, {
            onSuccess: () => {
              pushToast(`${pendingDelete.name} deleted`, "success");
              setPendingDelete(null);
            },
            onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't delete this product", "error"),
          });
        }}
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
