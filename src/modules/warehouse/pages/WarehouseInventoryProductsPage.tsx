import { useRef, useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Search, PackageCheck, AlertTriangle, Upload } from "lucide-react";
import { warehouseInventoryService, type AddWarehouseInventoryPayload } from "@/services/warehouseInventory/warehouseInventoryService";
import { warehouseCreateService } from "@/services/warehouseCreate/warehouseCreateService";
import { api } from "@/lib/apiClient";
import { usePermission } from "@/hooks/usePermission";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useUiStore } from "@/store/uiStore";
import type { WarehouseInventoryItem } from "@/services/warehouseInventory/warehouseInventoryService";
import styles from "./WarehouseInventoryProductsPage.module.css";

interface RawProduct {
  _id?: string;
  id?: string;
  name?: string;
  sku?: string;
  price?: number;
  mrp?: number;
  imageUrl?: string;
}

const EMPTY_FORM: AddWarehouseInventoryPayload = {
  warehouseId: "",
  productId: "",
  quantity: 0,
  isAvailable: true,
  lowStockThreshold: 5,
};

export function WarehouseInventoryProductsPage() {
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const canCreate = can("wh-inv", "create") || can("wh-products", "create");
  const canEdit = can("wh-inv", "edit") || can("wh-products", "edit");
  const canDelete = can("wh-inv", "delete") || can("wh-products", "delete");
  const [selectedWarehouseId, setSelectedWarehouseId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AddWarehouseInventoryPayload>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState(0);
  const [editThreshold, setEditThreshold] = useState(5);
  const [pendingRemove, setPendingRemove] = useState<WarehouseInventoryItem | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadWarehouseId, setUploadWarehouseId] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const pushToast = useUiStore((s) => s.pushToast);
  const productLabel = (item: WarehouseInventoryItem) => item.product?.name ?? item.product?.sku ?? "Product";

  const { data: warehouseData } = useQuery({
    queryKey: ["warehouses-list"],
    queryFn: () => warehouseCreateService.list(),
    staleTime: 120_000,
  });
  const warehouses = (warehouseData?.data ?? []).filter((w) => w.type === "warehouse");

  const { data: inventoryData, isLoading, isError } = useQuery({
    queryKey: ["wh-inventory", selectedWarehouseId],
    queryFn: () => warehouseInventoryService.list(selectedWarehouseId || undefined),
    staleTime: 30_000,
  });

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

  // Products already stocked at the warehouse picked in the add form, whatever the page filter shows.
  const { data: targetInventory } = useQuery({
    queryKey: ["wh-inventory", form.warehouseId, "add-form"],
    queryFn: () => warehouseInventoryService.list(form.warehouseId),
    enabled: showForm && !!form.warehouseId,
  });
  const addedProductIdsForWarehouse = useMemo(
    () => new Set((targetInventory?.items ?? []).map((i) => String(i.productId))),
    [targetInventory],
  );

  const available = items.filter((i) => i.isAvailable).length;
  const lowStock = items.filter((i) => i.quantity > 0 && i.quantity <= i.lowStockThreshold).length;
  const outOfStock = items.filter((i) => i.quantity === 0).length;

  const addMutation = useMutation({
    mutationFn: warehouseInventoryService.add,
    onSuccess: (_res, input) => {
      queryClient.invalidateQueries({ queryKey: ["wh-inventory"] });
      const product = allProducts.find((p) => String(p._id ?? p.id) === input.productId);
      const wh = warehouses.find((w) => w._id === input.warehouseId);
      pushToast(`${product?.name ?? "Product"} added to ${wh?.code ?? "the warehouse"} with ${input.quantity ?? 0} in stock`, "success");
      if (selectedWarehouseId && selectedWarehouseId !== input.warehouseId) setSelectedWarehouseId(input.warehouseId);
      setShowForm(false);
      setForm(EMPTY_FORM);
      setProductSearch("");
      setFormError(null);
    },
    onError: (err: Error) => setFormError(err.message ?? "Failed to add product."),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof warehouseInventoryService.update>[1] }) =>
      warehouseInventoryService.update(id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wh-inventory"] });
      pushToast("Stock updated", "success");
      setEditId(null);
    },
    onError: (err: Error) => pushToast(`Couldn't update stock: ${err.message}`, "error"),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ item, isAvailable }: { item: WarehouseInventoryItem; isAvailable: boolean }) =>
      warehouseInventoryService.update(item._id, { isAvailable }),
    onSuccess: (_res, { item, isAvailable }) => {
      queryClient.invalidateQueries({ queryKey: ["wh-inventory"] });
      pushToast(`${productLabel(item)} marked ${isAvailable ? "available" : "unavailable"}`, "success");
    },
    onError: (err: Error) => pushToast(`Couldn't change availability: ${err.message}`, "error"),
  });

  const removeMutation = useMutation({
    mutationFn: (item: WarehouseInventoryItem) => warehouseInventoryService.remove(item._id),
    onSuccess: (_res, item) => {
      queryClient.invalidateQueries({ queryKey: ["wh-inventory"] });
      pushToast(`${productLabel(item)} removed from the warehouse`, "success");
      setPendingRemove(null);
    },
    onError: (err: Error) => pushToast(`Couldn't remove: ${err.message}`, "error"),
  });

  const uploadMutation = useMutation({
    mutationFn: ({ warehouseId, file }: { warehouseId: string; file: File }) =>
      warehouseInventoryService.importMasterSheet(warehouseId, file),
    onSuccess: (result, { warehouseId }) => {
      queryClient.invalidateQueries({ queryKey: ["wh-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["products-for-select"] });
      const failed = result.errors?.length ?? 0;
      const warehouse = warehouses.find((w) => w._id === warehouseId);
      if (warehouseId !== selectedWarehouseId) setSelectedWarehouseId(warehouseId);
      pushToast(
        `${result.stocked ?? 0} SKUs stocked at ${warehouse?.name ?? "this warehouse"} (${result.created} new products, ${result.updated} updated${failed ? `, ${failed} failed` : ""})`,
        failed && !(result.stocked ?? 0) ? "error" : "success",
      );
      setUploadOpen(false);
      setUploadFile(null);
      setUploadError(failed ? result.errors.slice(0, 3).map((row) => `Row ${row.row}: ${row.error}`).join(" ") : null);
    },
    onError: (err: Error) => setUploadError(err.message ?? "Master sheet upload failed"),
  });

  function openUpload() {
    if (warehouses.length === 0) {
      pushToast("No warehouses are available yet", "error");
      return;
    }
    setUploadWarehouseId(selectedWarehouseId || warehouses[0]!._id);
    setUploadFile(null);
    setUploadError(null);
    setUploadOpen(true);
  }

  function openForm() {
    setForm({ ...EMPTY_FORM, warehouseId: selectedWarehouseId });
    setProductSearch("");
    setFormError(null);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.warehouseId) { setFormError("Select a warehouse first."); return; }
    if (!form.productId) { setFormError("Select a product."); return; }
    if (addedProductIdsForWarehouse.has(form.productId)) { setFormError("That product is already stocked at this warehouse."); return; }
    const isQty = (n: number | undefined) => Number.isInteger(n ?? 0) && (n ?? 0) >= 0 && (n ?? 0) <= 1_000_000;
    if (!isQty(form.quantity)) { setFormError("Initial quantity must be a whole number from 0 to 1,000,000."); return; }
    if (!isQty(form.lowStockThreshold)) { setFormError("Low stock alert must be a whole number, 0 or more."); return; }
    setFormError(null);
    addMutation.mutate(form);
  }

  function startEdit(id: string, qty: number, threshold: number) {
    setEditId(id);
    setEditQty(qty);
    setEditThreshold(threshold);
  }

  function saveEdit(id: string) {
    if (![editQty, editThreshold].every((n) => Number.isInteger(n) && n >= 0)) {
      pushToast("Quantity and low stock alert must be whole numbers, 0 or more", "error");
      return;
    }
    updateMutation.mutate({ id, patch: { quantity: editQty, lowStockThreshold: editThreshold } });
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Warehouse Products</h2>
          <p className={styles.subtitle}>Manage which products are stocked at each warehouse and track quantities.</p>
        </div>
        {canCreate && (
          <div className={styles.headerActions}>
            <Button size="sm" variant="secondary" onClick={openUpload}>
              <Upload size={14} /> Upload master sheet
            </Button>
            <Button size="sm" variant="primary" onClick={openForm}>
              <Plus size={14} /> Add Product
            </Button>
          </div>
        )}
      </div>

      {/* Warehouse selector */}
      <div className={styles.warehouseBar}>
        <select
          className={styles.warehouseSelect}
          value={selectedWarehouseId}
          onChange={(e) => setSelectedWarehouseId(e.target.value)}
        >
          <option value="">All warehouses</option>
          {warehouses.map((w) => (
            <option key={w._id} value={w._id}>{w.name} ({w.code})</option>
          ))}
        </select>
        <span className={styles.totalCount}>{total} product{total !== 1 ? "s" : ""}</span>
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
        <p className={styles.error}>Failed to load warehouse inventory.</p>
      ) : items.length === 0 ? (
        <Card className={styles.emptyCard}>
          <p className={styles.empty}>
            {selectedWarehouseId
              ? <>No products added to this warehouse yet. Click <strong>Add Product</strong> or upload a master sheet.</>
              : "No warehouse inventory records found. Add products to a warehouse to see them here."}
          </p>
        </Card>
      ) : (
        <Card className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                {!selectedWarehouseId && <th>Warehouse</th>}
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
                const whName = warehouses.find((w) => w._id === String(item.warehouseId))?.name ?? String(item.warehouseId).slice(-6);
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
                    {!selectedWarehouseId && <td className={styles.muteCell}>{whName}</td>}
                    <td className={styles.priceCell}>
                      {p?.mrp != null ? `₹${p.mrp}` : "—"}
                      {p?.price != null && p.price !== p.mrp && (
                        <span className={styles.sellingPrice}> · ₹{p.price}</span>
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
                        disabled={!canEdit}
                        onClick={() => toggleMutation.mutate({ item, isAvailable: !item.isAvailable })}
                      >
                        <Badge label={item.isAvailable ? "Yes" : "No"} tone={item.isAvailable ? "green" : "grey"} />
                      </button>
                    </td>
                    <td className={styles.actionCell}>
                      {isEditing ? (
                        <>
                          <Button size="sm" variant="primary" onClick={() => saveEdit(item._id)}>Save</Button>
                          <Button size="sm" variant="secondary" onClick={() => setEditId(null)}>Cancel</Button>
                        </>
                      ) : canDelete ? (
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => setPendingRemove(item)}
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
        title="Add Product to Warehouse"
        description="Select a product from the catalog and set its initial stock quantity."
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          {/* Warehouse */}
          <label className={styles.label}>
            Warehouse *
            <select
              className={styles.input}
              value={form.warehouseId}
              onChange={(e) => {
                const newWhId = e.target.value;
                setForm((f) => ({ ...f, warehouseId: newWhId }));
                setFormError(null);
              }}
              required
            >
              <option value="">— Select warehouse —</option>
              {warehouses.map((w) => (
                <option key={w._id} value={w._id}>{w.name} ({w.code})</option>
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
              {(() => {
                const q = productSearch.toLowerCase();
                const allMatchingProducts = allProducts.filter((p) =>
                  !q || (p.name ?? "").toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q),
                ).slice(0, 30);

                if (allMatchingProducts.length === 0) {
                  return (
                    <div className={styles.listEmpty}>
                      {productSearch ? "No products match your search." : "Catalog is empty."}
                    </div>
                  );
                }

                return allMatchingProducts.map((p) => {
                  const id = String(p._id ?? p.id ?? "");
                  const alreadyInWh = form.warehouseId
                    ? addedProductIdsForWarehouse.has(id)
                    : false;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={styles.productRow}
                      data-selected={id === form.productId}
                      data-disabled={alreadyInWh}
                      disabled={alreadyInWh}
                      onClick={() => {
                        if (alreadyInWh) return;
                        setForm((f) => ({ ...f, productId: id }));
                        setProductSearch(p.name ?? "");
                        setFormError(null);
                      }}
                    >
                      {p.imageUrl && <img src={p.imageUrl} alt="" className={styles.rowImg} />}
                      <div style={{ flex: 1 }}>
                        <div className={styles.rowName}>{p.name}</div>
                        <div className={styles.rowMeta}>{p.sku}{p.mrp != null ? ` · ₹${p.mrp}` : ""}</div>
                      </div>
                      {alreadyInWh && (
                        <span className={styles.alreadyTag}>Already added</span>
                      )}
                    </button>
                  );
                });
              })()}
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
            Available for dispatch
          </label>

          {formError && <p className={styles.error}>{formError}</p>}

          <div className={styles.formActions}>
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={addMutation.isPending || !form.productId}>
              {addMutation.isPending ? "Adding…" : "Add to Warehouse"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={uploadOpen}
        onOpenChange={(open) => { if (!open && !uploadMutation.isPending) { setUploadOpen(false); setUploadError(null); } }}
        title="Upload master sheet"
        description="SKU Master rows are added to the selected warehouse. Products already stocked there keep their current quantity."
      >
        <div className={styles.form}>
          <label className={styles.label}>
            Warehouse *
            <select
              className={styles.input}
              value={uploadWarehouseId}
              onChange={(e) => setUploadWarehouseId(e.target.value)}
            >
              <option value="">— Select warehouse —</option>
              {warehouses.map((w) => (
                <option key={w._id} value={w._id}>{w.name} ({w.code})</option>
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
              e.target.value = "";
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
              disabled={!uploadFile || !uploadWarehouseId || uploadMutation.isPending}
              isLoading={uploadMutation.isPending}
              onClick={() => uploadFile && uploadWarehouseId && uploadMutation.mutate({ warehouseId: uploadWarehouseId, file: uploadFile })}
            >
              Upload to this warehouse
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={!!pendingRemove}
        onOpenChange={(open) => { if (!open) setPendingRemove(null); }}
        title={`Remove ${pendingRemove ? productLabel(pendingRemove) : "product"} from ${pendingRemove?.warehouse?.code ?? "this warehouse"}?`}
        description={`Its stock record (${pendingRemove?.quantity ?? 0} units) is deleted. Products still needed by open goods requests can't be removed.`}
        confirmLabel="Remove Product"
        tone="danger"
        isLoading={removeMutation.isPending}
        onConfirm={() => { if (pendingRemove) removeMutation.mutate(pendingRemove); }}
      />
    </div>
  );
}
