import { useState, useEffect } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import type { AdminProductInput } from "@/types/catalog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: AdminProductInput) => void;
  isLoading: boolean;
}

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const EMPTY: AdminProductInput = {
  sku: "",
  name: "",
  brand: "",
  price: 0,
  mrp: 0,
  baseCost: 0,
  stock: 0,
  uom: "",
  hsnCode: "",
  taxPercent: 0,
  gstRate: 0,
  status: "draft",
  categoryId: "",
  subcategoryId: "",
  description: "",
  imageUrl: "",
};

export function ProductFormModal({ open, onOpenChange, onSubmit, isLoading }: Props) {
  const [form, setForm] = useState<AdminProductInput>(EMPTY);

  useEffect(() => {
    if (open) setForm(EMPTY);
  }, [open]);

  function set<K extends keyof AdminProductInput>(key: K, value: AdminProductInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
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
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="New product"
      description="Fill in the key fields. You can edit everything else after creation."
      footer={
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button size="sm" variant="secondary" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button size="sm" variant="primary" isLoading={isLoading} onClick={handleSubmit as never}>
            Create product
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <FieldLabel>SKU *</FieldLabel>
            <Input value={form.sku} onChange={(e) => set("sku", e.target.value)} placeholder="e.g. FRT-001" required />
          </div>
          <div>
            <FieldLabel>Status</FieldLabel>
            <Select
              value={form.status ?? "draft"}
              onValueChange={(v) => set("status", v as AdminProductInput["status"])}
              options={STATUS_OPTIONS}
              aria-label="Status"
            />
          </div>
        </div>
        <div>
          <FieldLabel>Product name *</FieldLabel>
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Organic Bananas 500g" required />
        </div>
        <div>
          <FieldLabel>Brand</FieldLabel>
          <Input value={form.brand ?? ""} onChange={(e) => set("brand", e.target.value)} placeholder="e.g. Nature's Best" />
        </div>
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
        <div>
          <FieldLabel>Image URL</FieldLabel>
          <Input type="url" value={form.imageUrl ?? ""} onChange={(e) => set("imageUrl", e.target.value)} placeholder="https://..." />
        </div>
        <div>
          <FieldLabel>Description</FieldLabel>
          <Input value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} placeholder="Short product description" />
        </div>
      </form>
    </Dialog>
  );
}
