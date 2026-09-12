import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ImageUploadGrid } from "@/components/ui/ImageUploadGrid";
import { warehouseCreateService } from "@/services/warehouseCreate/warehouseCreateService";
import { warehouseInventoryService } from "@/services/warehouseInventory/warehouseInventoryService";
import type { AdminProductInput, WarehouseStockRow } from "@/types/catalog";
import type { FullProduct } from "@/services/catalog/catalogService";
import styles from "./ProductFormModal.module.css";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: AdminProductInput) => void;
  isLoading: boolean;
  editProduct?: FullProduct | null;
}

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const EMPTY: AdminProductInput = {
  sku: "", name: "", brand: "", price: 0, mrp: 0, baseCost: 0,
  stock: 0, uom: "", hsnCode: "", taxPercent: 0, gstRate: 0,
  status: "draft", categoryId: "", subcategoryId: "",
  description: "", imageUrl: "", images: [],
  warehouseStock: [],
};

const EMPTY_ROW: WarehouseStockRow = { warehouseId: "", quantity: 0 };

function descriptionText(d: FullProduct["description"]): string {
  if (!d) return "";
  if (typeof d === "string") return d;
  return d.about ?? "";
}

export function ProductFormModal({ open, onOpenChange, onSubmit, isLoading, editProduct }: Props) {
  const isEdit = Boolean(editProduct);
  const [form, setForm] = useState<AdminProductInput>(EMPTY);

  const { data: warehouseData } = useQuery({
    queryKey: ["warehouses-for-select"],
    queryFn: () => warehouseCreateService.list(),
    staleTime: 120_000,
  });
  const warehouses = (warehouseData?.data ?? []).filter((w) => w.type === "warehouse");

  const { data: whInvData } = useQuery({
    queryKey: ["wh-inventory-all-for-product"],
    queryFn: () => warehouseInventoryService.list(),
    staleTime: 60_000,
    enabled: isEdit && open,
  });

  useEffect(() => {
    if (!open) return;
    if (editProduct) {
      const existingEntries = (whInvData?.items ?? []).filter(
        (i) => String(i.productId) === editProduct._id,
      );
      const warehouseStock: WarehouseStockRow[] = existingEntries.map((i) => ({
        warehouseId: String(i.warehouseId),
        quantity: i.quantity,
      }));
      setForm({
        sku: editProduct.sku,
        name: editProduct.name,
        brand: editProduct.brand ?? "",
        price: editProduct.price ?? 0,
        mrp: editProduct.mrp ?? 0,
        baseCost: editProduct.baseCost ?? 0,
        stock: editProduct.stockQuantity ?? 0,
        uom: editProduct.uom ?? "",
        hsnCode: editProduct.hsnCode ?? "",
        taxPercent: editProduct.taxPercent ?? 0,
        gstRate: editProduct.gstRate ?? 0,
        status: (editProduct.status as AdminProductInput["status"]) ?? "draft",
        categoryId: editProduct.categoryId ?? "",
        subcategoryId: editProduct.subcategoryId ?? "",
        description: descriptionText(editProduct.description),
        imageUrl: editProduct.imageUrl ?? "",
        images: editProduct.images ?? (editProduct.imageUrl ? [editProduct.imageUrl] : []),
        warehouseStock: warehouseStock.length > 0 ? warehouseStock : [],
      });
    } else {
      setForm(EMPTY);
    }
  }, [open, editProduct, whInvData]);

  function set<K extends keyof AdminProductInput>(key: K, value: AdminProductInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function addStockRow() {
    setForm((f) => ({ ...f, warehouseStock: [...(f.warehouseStock ?? []), { ...EMPTY_ROW }] }));
  }

  function removeStockRow(idx: number) {
    setForm((f) => ({ ...f, warehouseStock: (f.warehouseStock ?? []).filter((_, i) => i !== idx) }));
  }

  function updateStockRow(idx: number, field: keyof WarehouseStockRow, value: string | number) {
    setForm((f) => {
      const rows = [...(f.warehouseStock ?? [])];
      rows[idx] = { ...rows[idx], [field]: value };
      return { ...f, warehouseStock: rows };
    });
  }

  const stockRows = form.warehouseStock ?? [];

  // Build options excluding already-selected warehouses (except the current row)
  function warehouseOptions(currentRowIdx: number) {
    const usedIds = stockRows
      .map((r, i) => (i !== currentRowIdx ? r.warehouseId : ""))
      .filter(Boolean);
    return warehouses
      .filter((w) => !usedIds.includes(w._id))
      .map((w) => ({ value: w._id, label: `${w.name} (${w.code})` }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.sku.trim() || !form.name.trim()) return;
    onSubmit({
      ...form,
      sku: form.sku.trim(),
      name: form.name.trim(),
      brand: form.brand?.trim() || undefined,
      uom: form.uom?.trim() || undefined,
      hsnCode: form.hsnCode?.trim() || undefined,
      categoryId: form.categoryId?.trim() || undefined,
      subcategoryId: form.subcategoryId?.trim() || undefined,
      description: form.description?.trim() || undefined,
      imageUrl: form.imageUrl?.trim() || undefined,
      images: form.images ?? [],
      warehouseStock: stockRows.filter((r) => r.warehouseId),
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? `Edit product — ${editProduct?.sku}` : "New product"}
      description={isEdit ? "Update product details and warehouse stock." : "Fill in the key fields. You can edit everything else after creation."}
      footer={
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button size="sm" variant="secondary" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
          <Button size="sm" variant="primary" isLoading={isLoading} onClick={handleSubmit as never}>
            {isEdit ? "Save changes" : "Create product"}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {/* SKU + Status */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <FieldLabel>SKU *</FieldLabel>
            <Input value={form.sku} onChange={(e) => set("sku", e.target.value)} placeholder="e.g. FRT-001" required disabled={isEdit} />
          </div>
          <div>
            <FieldLabel>Status</FieldLabel>
            <Select value={form.status ?? "draft"} onValueChange={(v) => set("status", v as AdminProductInput["status"])} options={STATUS_OPTIONS} aria-label="Status" />
          </div>
        </div>

        {/* Name */}
        <div>
          <FieldLabel>Product name *</FieldLabel>
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Organic Bananas 500g" required />
        </div>

        {/* Brand */}
        <div>
          <FieldLabel>Brand</FieldLabel>
          <Input value={form.brand ?? ""} onChange={(e) => set("brand", e.target.value)} placeholder="e.g. Nature's Best" />
        </div>

        {/* Prices */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <div>
            <FieldLabel>MRP (₹) *</FieldLabel>
            <Input type="number" min="0" step="0.01" value={form.mrp} onChange={(e) => set("mrp", parseFloat(e.target.value) || 0)} required />
          </div>
          <div>
            <FieldLabel>Selling price (₹) *</FieldLabel>
            <Input type="number" min="0" step="0.01" value={form.price} onChange={(e) => set("price", parseFloat(e.target.value) || 0)} required />
          </div>
          <div>
            <FieldLabel>Cost (₹)</FieldLabel>
            <Input type="number" min="0" step="0.01" value={form.baseCost ?? 0} onChange={(e) => set("baseCost", parseFloat(e.target.value) || 0)} />
          </div>
        </div>

        {/* Stock + UOM */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <FieldLabel>Stock qty</FieldLabel>
            <Input type="number" min="0" value={form.stock ?? 0} onChange={(e) => set("stock", parseInt(e.target.value, 10) || 0)} />
          </div>
          <div>
            <FieldLabel>UOM</FieldLabel>
            <Input value={form.uom ?? ""} onChange={(e) => set("uom", e.target.value)} placeholder="e.g. 500g, 1 litre" />
          </div>
        </div>

        {/* Tax */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <div>
            <FieldLabel>HSN code</FieldLabel>
            <Input value={form.hsnCode ?? ""} onChange={(e) => set("hsnCode", e.target.value)} />
          </div>
          <div>
            <FieldLabel>Tax %</FieldLabel>
            <Input type="number" min="0" max="100" step="0.5" value={form.taxPercent ?? 0} onChange={(e) => set("taxPercent", parseFloat(e.target.value) || 0)} />
          </div>
          <div>
            <FieldLabel>GST rate %</FieldLabel>
            <Input type="number" min="0" max="100" step="0.5" value={form.gstRate ?? 0} onChange={(e) => set("gstRate", parseFloat(e.target.value) || 0)} />
          </div>
        </div>

        {/* Product Images */}
        <div>
          <FieldLabel>Product images (up to 5)</FieldLabel>
          <ImageUploadGrid
            images={form.images ?? []}
            onChange={(imgs) => {
              set("images", imgs);
              set("imageUrl", imgs[0] ?? "");
            }}
            max={5}
            disabled={isLoading}
          />
        </div>
        <div>
          <FieldLabel>Description</FieldLabel>
          <Input value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} placeholder="Short product description" />
        </div>

        {/* Warehouse Stock — row-based */}
        <div className={styles.warehouseSection}>
          <div className={styles.warehouseSectionTitle}>Warehouse Stock</div>

          {warehouses.length === 0 ? (
            <p className={styles.noWarehouses}>No warehouses configured yet.</p>
          ) : (
            <table className={styles.stockTable}>
              <thead>
                <tr>
                  <th className={styles.thWarehouse}>WAREHOUSE</th>
                  <th className={styles.thQty}>QTY</th>
                  <th className={styles.thActions} />
                </tr>
              </thead>
              <tbody>
                {stockRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className={styles.emptyRow}>
                      No warehouses added.{" "}
                      <button type="button" className={styles.addInlineBtn} onClick={addStockRow}>
                        Add one
                      </button>
                    </td>
                  </tr>
                ) : (
                  stockRows.map((row, idx) => (
                    <tr key={idx} className={styles.stockRow}>
                      <td className={styles.tdWarehouse}>
                        <Select
                          value={row.warehouseId}
                          onValueChange={(v) => updateStockRow(idx, "warehouseId", v)}
                          options={[
                            { value: "", label: "Select warehouse…" },
                            ...warehouseOptions(idx),
                          ]}
                          aria-label="Warehouse"
                        />
                      </td>
                      <td className={styles.tdQty}>
                        <Input
                          type="number"
                          min="0"
                          value={row.quantity}
                          onChange={(e) => updateStockRow(idx, "quantity", parseInt(e.target.value, 10) || 0)}
                          placeholder="0"
                        />
                      </td>
                      <td className={styles.tdActions}>
                        {idx === stockRows.length - 1 && (
                          <button
                            type="button"
                            className={styles.addRowBtn}
                            onClick={addStockRow}
                            title="Add row"
                          >
                            <Plus size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          className={styles.deleteRowBtn}
                          onClick={() => removeStockRow(idx)}
                          title="Remove row"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {warehouses.length > 0 && stockRows.length === 0 && (
            <button type="button" className={styles.addFirstRowBtn} onClick={addStockRow}>
              <Plus size={13} /> Add warehouse stock
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
