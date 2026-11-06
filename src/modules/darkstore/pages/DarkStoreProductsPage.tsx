import { useDeferredValue, useRef, useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Search, PackageCheck, AlertTriangle, Upload } from "lucide-react";
import { BulkStockLoadButton } from "@/modules/catalog/components/BulkStockLoadModal";
import { darkStoreInventoryService, type AddInventoryPayload } from "@/services/darkStoreInventory/darkStoreInventoryService";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { api } from "@/lib/apiClient";
import { usePermission } from "@/hooks/usePermission";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useUiStore } from "@/store/uiStore";
import styles from "./DarkStoreProductsPage.module.css";

interface RawProduct {
  _id?: string;
  id?: string;
  name?: string;
  sku?: string;
  price?: number;
  mrp?: number;
  imageUrl?: string;
  thumbnailUrl?: string;
}

const EMPTY_FORM: AddInventoryPayload = {
  storeId: "",
  productId: "",
  quantity: 0,
  isAvailable: true,
  lowStockThreshold: 5,
};

export function DarkStoreProductsPage() {
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const canCreate = can("store-inv", "create") || can("ds-products", "create");
  const canEdit = can("store-inv", "edit") || can("ds-products", "edit");
  const canDelete = can("store-inv", "delete") || can("ds-products", "delete");
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AddInventoryPayload>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState(0);
  const [editThreshold, setEditThreshold] = useState(5);
  const [pendingRemove, setPendingRemove] = useState<{ id: string; name: string } | null>(null);
  const [listSearch, setListSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadStoreId, setUploadStoreId] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const deferredSearch = useDeferredValue(listSearch.trim());
  const pushToast = useUiStore((s) => s.pushToast);
  const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

  const { data: storeRecords = [] } = useStoreRecords();

  const { data: summary } = useQuery({
    queryKey: ["ds-inventory-all-counts"],
    queryFn: () => darkStoreInventoryService.summary(),
    staleTime: 30_000,
  });
  const countByStore = useMemo(() => {
    const map: Record<string, number> = {};
    for (const row of summary?.counts ?? []) map[row.storeId] = row.count;
    return map;
  }, [summary]);

  const { data: inventoryData, isLoading, isError } = useQuery({
    queryKey: ["ds-inventory", selectedStoreId, deferredSearch],
    queryFn: () => darkStoreInventoryService.list(selectedStoreId || undefined, deferredSearch || undefined),
    staleTime: 15_000,
  });

  // Full product catalog for the add dialog
  const { data: allProducts = [] } = useQuery({
    queryKey: ["products-for-select"],
    queryFn: async (): Promise<RawProduct[]> => {
      try {
        const res = await api.get<{ list?: RawProduct[]; data?: RawProduct[] } | RawProduct[]>("/api/v1/admin/products");
        return Array.isArray(res) ? res : ((res as { list?: RawProduct[] }).list ?? (res as { data?: RawProduct[] }).data ?? []);
      } catch { return []; }
    },
    staleTime: 120_000,
  });

  const items = inventoryData?.items ?? [];
  const total = inventoryData?.total ?? 0;

  const { data: formStoreInventory } = useQuery({
    queryKey: ["ds-inventory", form.storeId],
    queryFn: () => darkStoreInventoryService.list(form.storeId),
    enabled: showForm && !!form.storeId,
    staleTime: 30_000,
  });
  const addedProductIds = useMemo(
    () => new Set((formStoreInventory?.items ?? []).map((i) => String(i.productId))),
    [formStoreInventory],
  );

  // Filter catalog by search, exclude already-added
  const filteredProducts = useMemo(() => {
    const q = productSearch.toLowerCase();
    return allProducts.filter((p) => {
      const id = String(p._id ?? p.id ?? "");
      if (addedProductIds.has(id)) return false;
      return !q || (p.name ?? "").toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q);
    });
  }, [allProducts, productSearch, addedProductIds]);

  // KPIs
  const available = items.filter((i) => i.isAvailable).length;
  const lowStock = items.filter((i) => i.quantity <= i.lowStockThreshold && i.quantity > 0).length;
  const outOfStock = items.filter((i) => i.quantity === 0).length;

  const addMutation = useMutation({
    mutationFn: darkStoreInventoryService.add,
    onSuccess: (_res, payload) => {
      queryClient.invalidateQueries({ queryKey: ["ds-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["ds-inventory-all"] });
      queryClient.invalidateQueries({ queryKey: ["ds-inventory-all-counts"] });
      const name = allProducts.find((p) => String(p._id ?? p.id) === payload.productId)?.name ?? "Product";
      const store = storeRecords.find((s) => s._id === payload.storeId)?.name ?? "store";
      pushToast(`${name} added to ${store}`, "success");
      if (payload.storeId !== selectedStoreId) setSelectedStoreId(payload.storeId);
      setShowForm(false);
      setForm(EMPTY_FORM);
      setProductSearch("");
      setFormError(null);
    },
    onError: (err: Error) => setFormError(err.message ?? "Failed to add product."),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; name: string; patch: Parameters<typeof darkStoreInventoryService.update>[1] }) =>
      darkStoreInventoryService.update(id, patch),
    onSuccess: (_res, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["ds-inventory"] });
      pushToast(`${name} stock updated`, "success");
      setEditId(null);
    },
    onError: (err) => pushToast(`Couldn't update stock: ${errorText(err)}`, "error"),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; name: string; isAvailable: boolean }) =>
      darkStoreInventoryService.update(id, { isAvailable }),
    onSuccess: (_res, { name, isAvailable }) => {
      queryClient.invalidateQueries({ queryKey: ["ds-inventory"] });
      pushToast(`${name} ${isAvailable ? "available" : "unavailable"} for ordering`, "success");
    },
    onError: (err) => pushToast(`Couldn't change availability: ${errorText(err)}`, "error"),
  });

  const removeMutation = useMutation({
    mutationFn: ({ id }: { id: string; name: string }) => darkStoreInventoryService.remove(id),
    onSuccess: (_res, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["ds-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["ds-inventory-all"] });
      queryClient.invalidateQueries({ queryKey: ["ds-inventory-all-counts"] });
      pushToast(`${name} removed from this store`, "success");
      setPendingRemove(null);
    },
    onError: (err) => pushToast(`Couldn't remove: ${errorText(err)}`, "error"),
  });

  const uploadMutation = useMutation({
    mutationFn: ({ storeId, file }: { storeId: string; file: File }) => darkStoreInventoryService.importMasterSheet(storeId, file),
    onSuccess: (result, { storeId }) => {
      queryClient.invalidateQueries({ queryKey: ["ds-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["ds-inventory-all"] });
      queryClient.invalidateQueries({ queryKey: ["ds-inventory-all-counts"] });
      const failed = result.errors?.length ?? 0;
      const store = storeRecords.find((s) => s._id === storeId);
      if (storeId !== selectedStoreId) setSelectedStoreId(storeId);
      pushToast(
        `${result.stocked ?? 0} SKUs stocked at ${store?.name ?? "this store"} (${result.created} new products, ${result.updated} updated${failed ? `, ${failed} failed` : ""})`,
        failed && !(result.stocked ?? 0) ? "error" : "success",
      );
      setUploadOpen(false);
      setUploadFile(null);
      setUploadError(failed ? result.errors.slice(0, 3).map((row) => `Row ${row.row}: ${row.error}`).join(" ") : null);
    },
    onError: (err) => setUploadError(errorText(err)),
  });

  function openUpload() {
    if (storeRecords.length === 0) {
      pushToast("No dark stores are available yet", "error");
      return;
    }
    setUploadStoreId(selectedStoreId || storeRecords[0]!._id);
    setUploadFile(null);
    setUploadError(null);
    setUploadOpen(true);
  }

  function openForm() {
    setForm({ ...EMPTY_FORM, storeId: selectedStoreId });
    setProductSearch("");
    setFormError(null);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.storeId) { setFormError("Select a dark store first."); return; }
    if (!form.productId) { setFormError("Select a product."); return; }
    setFormError(null);
    addMutation.mutate(form);
  }

  function startEdit(id: string, qty: number, threshold: number) {
    setEditId(id);
    setEditQty(qty);
    setEditThreshold(threshold);
  }

  function saveEdit(id: string, name: string) {
    updateMutation.mutate({ id, name, patch: { quantity: editQty, lowStockThreshold: editThreshold } });
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Dark Store Products</h2>
          <p className={styles.subtitle}>Manage which products are stocked at each dark store.</p>
        </div>
        {(canCreate || canEdit) && (
          <div className={styles.headerActions}>
            {canEdit ? <BulkStockLoadButton initialStoreId={selectedStoreId} /> : null}
            {canCreate ? (
              <>
                <Button size="sm" variant="secondary" onClick={openUpload}>
                  <Upload size={14} /> Upload master sheet
                </Button>
                <Button size="sm" variant="primary" onClick={openForm}>
                  <Plus size={14} /> Add Product
                </Button>
              </>
            ) : null}
          </div>
        )}
      </div>

      {/* Store selector */}
      <div className={styles.storeBar}>
        <select
          className={styles.storeSelect}
          value={selectedStoreId}
          onChange={(e) => setSelectedStoreId(e.target.value)}
        >
          <option value="">All dark stores</option>
          {storeRecords.map((s) => {
            const count = countByStore[s._id] ?? 0;
            return (
              <option key={s._id} value={s._id}>
                {s.name} ({s.code}){count > 0 ? ` · ${count} SKUs` : ""}
              </option>
            );
          })}
        </select>
        <div className={`${styles.searchWrap} ${styles.barSearch}`}>
          <Search size={13} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Filter by product or SKU"
            value={listSearch}
            onChange={(e) => setListSearch(e.target.value)}
          />
        </div>
        <span className={styles.totalCount}>
          {total} product{total !== 1 ? "s" : ""}
          {items.length < total ? ` · showing ${items.length}` : ""}
        </span>
      </div>

      {/* KPI chips */}
      {items.length > 0 && (
        <div className={styles.kpiRow}>
          <div className={styles.kpiChip}>
            <PackageCheck size={13} />
            <span className={styles.kpiVal}>{available}</span>
            <span className={styles.kpiLabel}>Available</span>
          </div>
          <div className={`${styles.kpiChip} ${lowStock > 0 ? styles.kpiAmber : ""}`}>
            <AlertTriangle size={13} />
            <span className={styles.kpiVal}>{lowStock}</span>
            <span className={styles.kpiLabel}>Low stock</span>
          </div>
          <div className={`${styles.kpiChip} ${outOfStock > 0 ? styles.kpiRed : ""}`}>
            <span className={styles.kpiVal}>{outOfStock}</span>
            <span className={styles.kpiLabel}>Out of stock</span>
          </div>
          <div className={styles.kpiChip}>
            <span className={styles.kpiVal}>{items.length - available}</span>
            <span className={styles.kpiLabel}>Unavailable</span>
          </div>
        </div>
      )}

      {isLoading ? (
        <p className={styles.empty}>Loading…</p>
      ) : isError ? (
        <p className={styles.error}>Failed to load inventory.</p>
      ) : items.length === 0 ? (
        <Card className={styles.emptyCard}>
          <p className={styles.empty}>
            {deferredSearch
              ? "No products match this filter."
              : selectedStoreId
                ? <>No products added to this store yet. Click <strong>Add Product</strong> or upload a master sheet.</>
                : "No products are stocked at any dark store yet."}
          </p>
        </Card>
      ) : (
        <Card className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                {!selectedStoreId && <th>Dark store</th>}
                <th>Price</th>
                <th>Stock Qty</th>
                <th>Reserved</th>
                <th>Low Stock Alert</th>
                <th>Available</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const p = item.product;
                const isLow = item.quantity > 0 && item.quantity <= item.lowStockThreshold;
                const isOut = item.quantity === 0;
                const isEditing = editId === item._id;
                return (
                  <tr key={item._id}>
                    <td>
                      <div className={styles.productCell}>
                        {p?.imageUrl && (
                          <img src={p.imageUrl} alt={p.name ?? ""} className={styles.productImg} />
                        )}
                        <span className={styles.productName}>{p?.name ?? "Unknown product"}</span>
                      </div>
                    </td>
                    <td className={styles.skuCell}>{p?.sku ?? "—"}</td>
                    {!selectedStoreId && (
                      <td className={styles.muteCell}>
                        {item.store?.name ?? storeRecords.find((s) => s._id === String(item.storeId))?.name ?? "—"}
                      </td>
                    )}
                    <td className={styles.priceCell}>
                      {p?.price != null ? `₹${p.price}` : p?.mrp ? `₹${p.mrp}` : "—"}
                      {p?.price != null && !!p.mrp && p.mrp > p.price && (
                        <s className={styles.sellingPrice}> ₹{p.mrp}</s>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          className={styles.qtyInput}
                          value={editQty}
                          onChange={(e) => setEditQty(Number(e.target.value))}
                        />
                      ) : (
                        <span
                          className={`${styles.qtyValue} ${isOut ? styles.qtyOut : isLow ? styles.qtyLow : ""}`}
                          onClick={canEdit ? () => startEdit(item._id, item.quantity, item.lowStockThreshold) : undefined}
                          title={canEdit ? "Click to edit" : undefined}
                        >
                          {item.quantity}
                          {isOut && <span className={styles.stockTag}>Out</span>}
                          {isLow && !isOut && <span className={styles.stockTagLow}>Low</span>}
                        </span>
                      )}
                    </td>
                    <td className={styles.muteCell}>{item.reservedQty}</td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          className={styles.qtyInput}
                          value={editThreshold}
                          onChange={(e) => setEditThreshold(Number(e.target.value))}
                        />
                      ) : (
                        <span className={styles.muteCell}>{item.lowStockThreshold}</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.toggleBtn}
                        disabled={!canEdit || toggleMutation.isPending}
                        onClick={() => toggleMutation.mutate({ id: item._id, name: p?.name ?? "Product", isAvailable: !item.isAvailable })}
                      >
                        <Badge label={item.isAvailable ? "Yes" : "No"} tone={item.isAvailable ? "green" : "grey"} />
                      </button>
                    </td>
                    <td className={styles.actionCell}>
                      {isEditing ? (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            isLoading={updateMutation.isPending}
                            disabled={editQty < item.reservedQty}
                            title={editQty < item.reservedQty ? `At least ${item.reservedQty} reserved by open orders` : undefined}
                            onClick={() => saveEdit(item._id, p?.name ?? "Product")}
                          >
                            Save
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => setEditId(null)}>Cancel</Button>
                        </>
                      ) : canDelete ? (
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => setPendingRemove({ id: item._id, name: p?.name ?? "Product" })}
                          title="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      {/* Add Product Dialog */}
      <Dialog
        open={showForm}
        onOpenChange={(open) => { if (!open) { setShowForm(false); setProductSearch(""); setFormError(null); } }}
        title="Add Product to Dark Store"
        description="Select a product from the catalog and set its initial stock."
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          {/* Store */}
          <label className={styles.label}>
            Dark Store *
            <select
              className={styles.input}
              value={form.storeId}
              onChange={(e) => setForm((f) => ({ ...f, storeId: e.target.value, productId: "" }))}
              required
            >
              <option value="">— Select dark store —</option>
              {storeRecords.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </label>

          {/* Product search */}
          <div className={styles.label}>
            Product *
            <div className={styles.searchWrap}>
              <Search size={13} className={styles.searchIcon} />
              <input
                className={styles.searchInput}
                placeholder="Search by name or SKU…"
                value={productSearch}
                onChange={(e) => { setProductSearch(e.target.value); setForm((f) => ({ ...f, productId: "" })); }}
              />
            </div>
            <div className={styles.productList}>
              {filteredProducts.length === 0 ? (
                <div className={styles.listEmpty}>
                  {productSearch ? "No products match your search." : "All products already added, or catalog is empty."}
                </div>
              ) : (
                filteredProducts.slice(0, 30).map((p) => {
                  const id = String(p._id ?? p.id ?? "");
                  return (
                    <button
                      key={id}
                      type="button"
                      className={styles.productRow}
                      data-selected={id === form.productId}
                      onClick={() => { setForm((f) => ({ ...f, productId: id })); setProductSearch(p.name ?? ""); }}
                    >
                      {p.imageUrl && <img src={p.imageUrl} alt="" className={styles.rowImg} />}
                      <div>
                        <div className={styles.rowName}>{p.name}</div>
                        <div className={styles.rowMeta}>{p.sku}{p.mrp != null ? ` · ₹${p.mrp}` : ""}</div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Qty + threshold */}
          <div className={styles.formRow}>
            <label className={styles.label}>
              Initial Quantity
              <input
                className={styles.input}
                type="number"
                min={0}
                value={form.quantity ?? 0}
                onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
              />
            </label>
            <label className={styles.label}>
              Low Stock Alert (qty)
              <input
                className={styles.input}
                type="number"
                min={0}
                value={form.lowStockThreshold ?? 5}
                onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: Number(e.target.value) }))}
              />
            </label>
          </div>

          <label className={styles.checkLabel}>
            <input
              type="checkbox"
              checked={form.isAvailable ?? true}
              onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
            />
            Available for ordering
          </label>

          {formError && <p className={styles.error}>{formError}</p>}

          <div className={styles.formActions}>
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={addMutation.isPending || !form.productId}>
              {addMutation.isPending ? "Adding…" : "Add to Store"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={uploadOpen}
        onOpenChange={(open) => { if (!open && !uploadMutation.isPending) { setUploadOpen(false); setUploadError(null); } }}
        title="Upload master sheet"
        description="SKU Master rows are added to the selected dark store. Products already stocked there keep their current quantity."
      >
        <div className={styles.form}>
          <label className={styles.label}>
            Dark store *
            <select
              className={styles.input}
              value={uploadStoreId}
              onChange={(e) => setUploadStoreId(e.target.value)}
            >
              <option value="">— Select dark store —</option>
              {storeRecords.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </label>
          <button type="button" className={styles.uploadPick} onClick={() => uploadRef.current?.click()}>
            <Upload size={16} />
            {uploadFile ? uploadFile.name : "Choose master sheet (.xlsx)"}
          </button>
          <input
            ref={uploadRef}
            type="file"
            accept=".xlsx,.xls"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              setUploadFile(file);
              setUploadError(null);
            }}
          />
          {uploadError && <p className={styles.error}>{uploadError}</p>}
          <div className={styles.formActions}>
            <Button type="button" variant="secondary" size="sm" onClick={() => setUploadOpen(false)} disabled={uploadMutation.isPending}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!uploadFile || !uploadStoreId || uploadMutation.isPending}
              isLoading={uploadMutation.isPending}
              onClick={() => uploadFile && uploadStoreId && uploadMutation.mutate({ storeId: uploadStoreId, file: uploadFile })}
            >
              Upload to this store
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={!!pendingRemove}
        onOpenChange={(open) => { if (!open) setPendingRemove(null); }}
        title={`Remove ${pendingRemove?.name ?? "product"} from this store?`}
        description="Customers served by this store can no longer order it. Products with stock reserved by open orders can't be removed."
        confirmLabel="Remove"
        tone="danger"
        isLoading={removeMutation.isPending}
        onConfirm={() => pendingRemove && removeMutation.mutate(pendingRemove)}
      />
    </div>
  );
}
