import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PackagePlus } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { categoryService } from "@/services/categories";
import { api } from "@/lib/apiClient";
import { bulkStockLoadService, type BulkStockJob, type BulkStockPreview } from "@/services/catalog/bulkStockLoadService";
import {
  BULK_STOCK_PRESETS,
  buildBulkStockLoadBody,
  bulkStockSelectionError,
  newIdempotencyKey,
  parseBulkQuantity,
  type BulkStockMode,
  type BulkStockSelection,
  type BulkStockStatus,
} from "@/modules/catalog/lib/bulkStockLoad";
import styles from "./BulkStockLoadModal.module.css";

interface PageProduct {
  id: string;
  name: string;
  sku: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialStoreId?: string;
  initialQuery?: string;
  initialWarehouseId?: string;
  pageProducts?: PageProduct[];
}

interface SearchProduct {
  _id?: string;
  id?: string;
  name?: string;
  sku?: string;
}

type Step = "form" | "confirm" | "progress";

function selectionFrom(
  mode: BulkStockMode,
  quantity: number,
  allStores: boolean,
  storeIds: string[],
  allProducts: boolean,
  productIds: string[],
  allCategories: boolean,
  categoryIds: string[],
  status: BulkStockStatus,
  q: string,
  warehouseId: string,
  saleableOnly: boolean,
): BulkStockSelection {
  return {
    mode,
    quantity,
    allStores,
    storeIds,
    allProducts,
    productIds,
    allCategories,
    categoryIds,
    status,
    q,
    warehouseId: warehouseId || undefined,
    saleableOnly,
  };
}

export function BulkStockLoadModal({
  open,
  onOpenChange,
  initialStoreId = "",
  initialQuery = "",
  initialWarehouseId = "",
  pageProducts = [],
}: Props) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>("form");
  const [mode, setMode] = useState<BulkStockMode>("add");
  const [quantityText, setQuantityText] = useState("100");
  const [allStores, setAllStores] = useState(!initialStoreId);
  const [storeIds, setStoreIds] = useState<string[]>(initialStoreId ? [initialStoreId] : []);
  const [allProducts, setAllProducts] = useState(true);
  const [productIds, setProductIds] = useState<string[]>([]);
  const [productLabels, setProductLabels] = useState<Record<string, string>>({});
  const [allCategories, setAllCategories] = useState(true);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [status, setStatus] = useState<BulkStockStatus>("active");
  const [q, setQ] = useState(initialQuery);
  const [saleableOnly, setSaleableOnly] = useState(true);
  const [productSearch, setProductSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<BulkStockPreview | null>(null);
  const [job, setJob] = useState<BulkStockJob | null>(null);
  const idempotencyKey = useRef("");

  const { data: stores = [] } = useStoreRecords();
  const { data: categories = [] } = useQuery({
    queryKey: ["categories-for-bulk-stock"],
    queryFn: () => categoryService.list(),
    enabled: open,
    staleTime: 120_000,
  });
  const { data: searchHits = [] } = useQuery({
    queryKey: ["bulk-stock-product-search", productSearch],
    enabled: open && !allProducts && productSearch.trim().length > 1,
    queryFn: async (): Promise<SearchProduct[]> => {
      const res = await api.get<SearchProduct[] | { list?: SearchProduct[] }>("/api/v1/admin/products", {
        q: productSearch.trim(),
        limit: 30,
        page: 1,
      });
      if (Array.isArray(res)) return res;
      return res.list ?? [];
    },
  });

  useEffect(() => {
    if (!open) return;
    setStep("form");
    setError(null);
    setPreview(null);
    setJob(null);
    setBusy(false);
    idempotencyKey.current = "";
    setAllStores(!initialStoreId);
    setStoreIds(initialStoreId ? [initialStoreId] : []);
    setQ(initialQuery);
  }, [open, initialStoreId, initialQuery]);

  const jobId = job?.jobId;
  const jobStatus = job?.status;
  useEffect(() => {
    if (step !== "progress" || !jobId || jobStatus !== "running") return;
    const timer = window.setInterval(() => {
      void bulkStockLoadService.job(jobId).then((next) => {
        setJob(next);
        if (next.status !== "running") {
          void queryClient.invalidateQueries({ queryKey: ["catalog-products"] });
          void queryClient.invalidateQueries({ queryKey: ["ds-inventory"] });
        }
      }).catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Couldn't read stock-load progress.");
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, jobId, jobStatus, queryClient]);

  const quantity = parseBulkQuantity(quantityText);
  const activeStores = useMemo(() => stores.filter((store) => store.isActive !== false), [stores]);
  const selection = selectionFrom(
    mode,
    quantity ?? 0,
    allStores,
    storeIds,
    allProducts,
    productIds,
    allCategories,
    categoryIds,
    status,
    q,
    initialWarehouseId,
    saleableOnly,
  );

  function toggle(list: string[], id: string, setList: (next: string[]) => void) {
    setList(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  }

  async function review() {
    const problem = bulkStockSelectionError(selection);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const next = await bulkStockLoadService.preview({
        ...selection,
        storeIds: allStores ? [] : storeIds,
        productIds: allProducts ? [] : productIds,
        categoryIds: allCategories ? [] : categoryIds,
      });
      setPreview(next);
      setStep("confirm");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't preview this stock load.");
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!preview) return;
    if (!idempotencyKey.current) idempotencyKey.current = newIdempotencyKey();
    setBusy(true);
    setError(null);
    try {
      const started = await bulkStockLoadService.start(buildBulkStockLoadBody(selection, idempotencyKey.current));
      setJob(started);
      setStep("progress");
      if (started.status !== "running") {
        void queryClient.invalidateQueries({ queryKey: ["catalog-products"] });
        void queryClient.invalidateQueries({ queryKey: ["ds-inventory"] });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update stock.");
    } finally {
      setBusy(false);
    }
  }

  const title = step === "confirm" ? "Confirm stock load" : step === "progress" ? "Stock load" : "Bulk stock load";
  const footer = step === "form" ? (
    <>
      <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
      <Button variant="primary" isLoading={busy} onClick={() => void review()}>Review</Button>
    </>
  ) : step === "confirm" ? (
    <>
      <Button variant="secondary" disabled={busy} onClick={() => setStep("form")}>Back</Button>
      <Button variant="primary" isLoading={busy} onClick={() => void confirm()}>
        {mode === "add" ? "Add stock" : "Set stock"}
      </Button>
    </>
  ) : (
    <Button variant="primary" disabled={job?.status === "running"} onClick={() => onOpenChange(false)}>Close</Button>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} description="Updates dark-store inventory the customer app sells from." footer={footer}>
      {step === "form" ? (
        <div className={styles.form}>
          <div className={styles.field}>
            <span className={styles.label}>How to apply the quantity</span>
            <div className={styles.row}>
              <label className={styles.choice}><input type="radio" name="stock-mode" checked={mode === "add"} onChange={() => setMode("add")} /> Add stock</label>
              <label className={styles.choice}><input type="radio" name="stock-mode" checked={mode === "set"} onChange={() => setMode("set")} /> Set stock</label>
            </div>
            <p className={styles.help}>
              {mode === "add"
                ? "Adds the quantity to the on-hand stock already at each store. Reserved units stay reserved."
                : "Replaces on-hand stock with this quantity. Rows held by open orders below that quantity are skipped."}
            </p>
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Quantity</span>
            <div className={styles.row}>
              {BULK_STOCK_PRESETS.map((preset) => (
                <button key={preset} type="button" className={styles.chip} data-on={quantityText === String(preset)} onClick={() => setQuantityText(String(preset))}>
                  {preset}
                </button>
              ))}
            </div>
            <input className={styles.input} inputMode="numeric" aria-label="Custom quantity" value={quantityText} onChange={(event) => setQuantityText(event.target.value)} />
          </div>

          <div className={styles.field}>
            <label className={styles.choice}>
              <input type="checkbox" checked={allStores} onChange={(event) => setAllStores(event.target.checked)} />
              All active dark stores ({activeStores.length})
            </label>
            {!allStores ? (
              <div className={styles.list}>
                {stores.map((store) => (
                  <label key={store._id} className={styles.listItem}>
                    <input type="checkbox" checked={storeIds.includes(store._id)} onChange={() => toggle(storeIds, store._id, setStoreIds)} />
                    <span>{store.name} ({store.code}){store.isActive === false ? " · inactive" : ""}</span>
                  </label>
                ))}
              </div>
            ) : null}
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Products</span>
            <div className={styles.row}>
              <label className={styles.choice}><input type="radio" name="product-scope" checked={allProducts} onChange={() => setAllProducts(true)} /> All matching filters</label>
              <label className={styles.choice}><input type="radio" name="product-scope" checked={!allProducts} onChange={() => setAllProducts(false)} /> Selected products</label>
            </div>
            {!allProducts ? (
              <>
                <input className={styles.input} placeholder="Search name or SKU" value={productSearch} onChange={(event) => setProductSearch(event.target.value)} aria-label="Search products" />
                {pageProducts.length > 0 ? (
                  <button
                    type="button"
                    className={styles.chip}
                    onClick={() => {
                      setProductIds(pageProducts.map((product) => product.id));
                      setProductLabels(Object.fromEntries(pageProducts.map((product) => [product.id, `${product.name} (${product.sku})`])));
                    }}
                  >
                    Use the {pageProducts.length} products on this page
                  </button>
                ) : null}
                <div className={styles.list}>
                  {searchHits.map((product) => {
                    const id = String(product._id || product.id || "");
                    if (!id) return null;
                    const label = `${product.name || "Product"}${product.sku ? ` (${product.sku})` : ""}`;
                    return (
                      <label key={id} className={styles.listItem}>
                        <input
                          type="checkbox"
                          checked={productIds.includes(id)}
                          onChange={() => {
                            toggle(productIds, id, setProductIds);
                            setProductLabels((current) => ({ ...current, [id]: label }));
                          }}
                        />
                        <span>{label}</span>
                      </label>
                    );
                  })}
                </div>
                {productIds.length > 0 ? <p className={styles.muted}>{productIds.length} selected. {productIds.slice(0, 3).map((id) => productLabels[id] || id).join(", ")}</p> : null}
              </>
            ) : (
              <input className={styles.input} placeholder="Filter by name, SKU, or brand" value={q} onChange={(event) => setQ(event.target.value)} aria-label="Product filter" />
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.choice}>
              <input type="checkbox" checked={allCategories} onChange={(event) => setAllCategories(event.target.checked)} />
              All categories
            </label>
            {!allCategories ? (
              <div className={styles.list}>
                {categories.map((category) => (
                  <label key={category.id} className={styles.listItem}>
                    <input type="checkbox" checked={categoryIds.includes(category.id)} onChange={() => toggle(categoryIds, category.id, setCategoryIds)} />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            ) : null}
          </div>

          <div className={styles.row}>
            <label className={styles.field}>
              <span className={styles.label}>Status</span>
              <select className={styles.select} value={status} onChange={(event) => setStatus(event.target.value as BulkStockStatus)} aria-label="Product status">
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            <label className={styles.choice}>
              <input type="checkbox" checked={saleableOnly} onChange={(event) => setSaleableOnly(event.target.checked)} />
              Saleable products only
            </label>
          </div>
          {error ? <p className={styles.error}>{error}</p> : null}
        </div>
      ) : null}

      {step === "confirm" && preview ? (
        <div className={styles.form}>
          <div className={styles.stats}>
            <div className={styles.stat}><b>{preview.productCount.toLocaleString()}</b><span>Products</span></div>
            <div className={styles.stat}><b>{preview.storeCount.toLocaleString()}</b><span>Dark stores</span></div>
            <div className={styles.stat}><b>{preview.previousStockTotal.toLocaleString()}</b><span>Previous on-hand</span></div>
            <div className={styles.stat}><b>{preview.newStockTotal.toLocaleString()}</b><span>New on-hand</span></div>
            <div className={styles.stat}><b>{preview.totalQuantity.toLocaleString()}</b><span>{preview.mode === "add" ? "Units to add" : "Units to set"}</span></div>
            <div className={styles.stat}><b>{preview.quantity.toLocaleString()}</b><span>Quantity each</span></div>
          </div>
          {preview.skippedPairs > 0 ? (
            <p className={styles.help}>
              {preview.skippedPairs.toLocaleString()} rows will be skipped
              {preview.skipped.reserved ? ` (${preview.skipped.reserved.toLocaleString()} reserved above the new quantity)` : ""}
              {preview.skipped.overflow ? ` (${preview.skipped.overflow.toLocaleString()} would pass the stock cap)` : ""}.
            </p>
          ) : null}
          {preview.sample.length > 0 ? (
            <table className={styles.sample}>
              <thead>
                <tr><th>Product</th><th>Store</th><th>Previous</th><th>New</th></tr>
              </thead>
              <tbody>
                {preview.sample.map((row) => (
                  <tr key={`${row.storeId}-${row.productId}`}>
                    <td>{row.productName}<div className={styles.muted}>{row.sku}</div></td>
                    <td>{row.storeName}</td>
                    <td>{row.previous}</td>
                    <td>{row.skippedReason ? row.previous : row.next}{row.skippedReason ? <div className={styles.muted}>{row.skippedReason}</div> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {error ? <p className={styles.error}>{error}</p> : null}
        </div>
      ) : null}

      {step === "progress" && job ? (
        <div className={styles.form}>
          <div className={styles.bar} aria-valuenow={job.percent}><div style={{ width: `${job.percent}%` }} /></div>
          <p className={styles.help}>{job.percent}% · {job.processed.toLocaleString()} of {job.pairCount.toLocaleString()} rows</p>
          <div className={styles.stats}>
            <div className={styles.stat}><b>{job.succeeded.toLocaleString()}</b><span>Updated</span></div>
            <div className={styles.stat}><b>{job.failed.toLocaleString()}</b><span>Skipped or failed</span></div>
            <div className={styles.stat}><b>{job.previousStockTotal.toLocaleString()}</b><span>Previous on-hand</span></div>
            <div className={styles.stat}><b>{job.newStockTotal.toLocaleString()}</b><span>New on-hand</span></div>
          </div>
          <p className={styles.help}>
            {job.status === "running" ? "Writing store inventory…" : job.status === "completed" ? "Dark-store stock is updated. Customer listing, search, category, and cart reads use this inventory." : job.error || "Stock load failed."}
          </p>
          {job.failures.length > 0 ? (
            <div className={styles.list}>
              {job.failures.slice(0, 20).map((failure) => (
                <div key={`${failure.storeId}-${failure.productId}`} className={styles.muted}>{failure.reason}</div>
              ))}
            </div>
          ) : null}
          {error ? <p className={styles.error}>{error}</p> : null}
        </div>
      ) : null}
    </Dialog>
  );
}

export function BulkStockLoadButton(props: Omit<Props, "open" | "onOpenChange">) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        <PackagePlus size={13} /> Bulk stock load
      </Button>
      <BulkStockLoadModal open={open} onOpenChange={setOpen} {...props} />
    </>
  );
}
