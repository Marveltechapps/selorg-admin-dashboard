import { useState } from "react";
import { Plus, Trash2, CheckCircle, RefreshCw, ChevronDown, Search, Pencil, XCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import {
  useDarkstoreWDRequests,
  useCreateWDTransferRequest,
  useReceiveWDTransfer,
  useUpdateWDTransferRequest,
  useCancelWDTransferRequest,
  useDarkstoreWDTransferLogs,
} from "@/modules/darkstore/hooks/useWDTransferRequests";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ReceiveShipmentDialog } from "@/modules/darkstore/components/ReceiveShipmentDialog";
import { ActionTimeline } from "@/components/ui/ActionTimeline";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Tabs } from "@/components/ui/Tabs";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import type { Tone } from "@/types/common";
import type { WDTransferRequest } from "@/types/warehouse";
import styles from "./DarkstoreTransferRequestsPage.module.css";

interface WarehouseOption { _id: string; name: string; code: string; }
interface InventoryItem { productId: string; quantity: number; product: { name: string; sku: string } | null; }


// ── Flow step tracker ──────────────────────────────────────────────────────────

const FLOW_STEPS = [
  { step: 1, label: "Request Sent", statuses: ["pending"] },
  { step: 2, label: "Under Review", statuses: ["pending"] },
  { step: 3, label: "Accepted", statuses: ["accepted"] },
  { step: 4, label: "Packed", statuses: ["packed"] },
  { step: 5, label: "Dispatched", statuses: ["dispatched"] },
  { step: 6, label: "Completed", statuses: ["completed"] },
] as const;

function currentStep(status: WDTransferRequest["status"]): number {
  switch (status) {
    case "pending": return 1;
    case "accepted": return 3;
    case "packed": return 4;
    case "dispatched": return 5;
    case "completed": return 6;
    default: return 0;
  }
}

function statusTone(status: string): Tone {
  switch (status) {
    case "pending": return "blue";
    case "accepted": return "green";
    case "packed": return "blue";
    case "dispatched": return "amber";
    case "completed": return "green";
    case "rejected": return "red";
    case "cancelled": return "grey";
    default: return "grey";
  }
}

const TAB_FILTERS: Record<string, WDTransferRequest["status"][]> = {
  "Active": ["pending", "accepted", "packed"],
  "Awaiting Receipt": ["dispatched"],
  "Completed": ["completed"],
  "Rejected": ["rejected"],
  "Cancelled": ["cancelled"],
};

const canEdit = (r: WDTransferRequest) => r.status === "pending";
const canCancel = (r: WDTransferRequest) => r.status === "pending" || r.status === "accepted";

interface RequestActions {
  onReceive?: (r: WDTransferRequest) => void;
  onEdit?: (r: WDTransferRequest) => void;
  onCancel?: (r: WDTransferRequest) => void;
}

// ── New request form ───────────────────────────────────────────────────────────

interface NewItem {
  id: string;          // local row id
  productId: string;
  sku: string;
  product_name: string;
  requested_qty: number;
}

const inp: React.CSSProperties = {
  fontSize: 12, padding: "5px 8px", border: "1px solid var(--border)",
  borderRadius: 6, outline: "none", boxShadow: "none", background: "var(--surface)",
  width: "100%", boxSizing: "border-box" as const,
};

// One row in the product table — has its own search + inline dropdown
function ProductRow({
  row,
  inventory,
  onChange,
  onRemove,
}: {
  row: NewItem;
  inventory: InventoryItem[];
  onChange: (id: string, patch: Partial<Omit<NewItem, "id">>) => void;
  onRemove: (id: string) => void;
}) {
  const [q, setQ] = useState(row.product_name);
  const [open, setOpen] = useState(false);

  const matches = q.trim()
    ? inventory.filter((inv) => {
        if (!inv.product) return false;
        const s = q.toLowerCase();
        return inv.product.name.toLowerCase().includes(s) || inv.product.sku.toLowerCase().includes(s);
      })
    : inventory;

  function pick(inv: InventoryItem) {
    if (!inv.product) return;
    setQ(inv.product.name);
    setOpen(false);
    onChange(row.id, { productId: inv.productId, sku: inv.product.sku, product_name: inv.product.name });
  }

  const filled = !!row.sku;

  return (
    <>
      {/* Product search cell */}
      <div style={{ position: "relative" }}>
        <div style={{ position: "relative" }}>
          <Search size={11} style={{ position: "absolute", left: 7, top: "50%", transform: "translateY(-50%)", color: "var(--mu)", pointerEvents: "none" }} />
          <input
            value={q}
            placeholder="Search product…"
            onChange={(e) => { setQ(e.target.value); setOpen(true); onChange(row.id, { sku: "", product_name: e.target.value }); }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            style={{ ...inp, paddingLeft: 24, border: `1px solid ${filled ? "#16a34a" : "var(--border)"}` }}
          />
        </div>
        {open && (
          <div style={{
            position: "absolute", top: "calc(100% + 2px)", left: 0, minWidth: "260px",
            background: "var(--card, #fff)", border: "1px solid var(--border)",
            borderRadius: 8, boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
            zIndex: 200, maxHeight: 200, overflowY: "auto",
          }}>
            {matches.length === 0 ? (
              <div style={{ padding: "10px 12px", fontSize: 12, color: "var(--mu)" }}>No matches</div>
            ) : matches.map((inv) => inv.product && (
              <button
                key={inv.productId}
                onMouseDown={(e) => { e.preventDefault(); pick(inv); }}
                style={{ display: "flex", width: "100%", alignItems: "center", gap: 8, padding: "8px 12px", background: "none", border: "none", borderBottom: "1px solid var(--border-soft)", cursor: "pointer", textAlign: "left" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--soft, #f5f5f5)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{inv.product.name}</div>
                  <div style={{ fontSize: 10, color: "var(--mu)", fontFamily: "var(--font-mono)" }}>{inv.product.sku}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, color: inv.quantity > 0 ? "#16a34a" : "#dc2626", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {inv.quantity} in stock
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SKU — read-only after selection, editable manually */}
      <input
        value={row.sku}
        placeholder="—"
        onChange={(e) => onChange(row.id, { sku: e.target.value })}
        style={{ ...inp, fontFamily: "var(--font-mono)", fontSize: 11 }}
      />

      {/* Product name */}
      <input
        value={row.product_name}
        placeholder="—"
        onChange={(e) => { setQ(e.target.value); onChange(row.id, { product_name: e.target.value }); }}
        style={inp}
      />

      {/* Qty */}
      <input
        type="number" min={1}
        value={row.requested_qty}
        onChange={(e) => onChange(row.id, { requested_qty: Math.max(1, Number(e.target.value)) })}
        style={{ ...inp, textAlign: "right" }}
      />

      {/* Remove */}
      <button onClick={() => onRemove(row.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--mu)", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Trash2 size={13} />
      </button>
    </>
  );
}

function newRow(): NewItem {
  return { id: Math.random().toString(36).slice(2), productId: "", sku: "", product_name: "", requested_qty: 1 };
}

function rowsFrom(request: WDTransferRequest): NewItem[] {
  return request.items.map((i) => ({
    id: Math.random().toString(36).slice(2),
    productId: i.product_id ?? "",
    sku: i.sku,
    product_name: i.product_name,
    requested_qty: i.requested_qty,
  }));
}

function RequestFormDialog({
  open,
  initial,
  onClose,
  onSubmit,
  loading,
}: {
  open: boolean;
  initial?: WDTransferRequest;
  onClose: () => void;
  onSubmit: (warehouseId: string, items: NewItem[], notes: string) => void;
  loading: boolean;
}) {
  const editing = !!initial;
  const [warehouseId, setWarehouseId] = useState(initial?.warehouse_id ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [rows, setRows] = useState<NewItem[]>(initial ? rowsFrom(initial) : [newRow()]);

  // Fetch all warehouses
  const { data: warehouseRes } = useQuery({
    queryKey: ["warehouses-for-select"],
    queryFn: () => api.get<WarehouseOption[] | { data?: WarehouseOption[] }>("/api/v1/admin/warehouses"),
    staleTime: 60_000,
  });
  const warehouses: WarehouseOption[] = Array.isArray(warehouseRes)
    ? warehouseRes
    : ((warehouseRes as { data?: WarehouseOption[] })?.data ?? []);
  const warehouseList = warehouses.filter((w) => (w as WarehouseOption & { type?: string }).type !== "dark_store");

  // Fetch inventory for selected warehouse
  const { data: invRes, isLoading: invLoading } = useQuery({
    queryKey: ["wh-inventory-for-request", warehouseId],
    queryFn: () => api.get<{ items?: InventoryItem[]; data?: InventoryItem[] } | InventoryItem[]>(
      `/api/v1/admin/store-warehouse/warehouse-inventory?warehouseId=${warehouseId}`
    ),
    enabled: !!warehouseId,
    staleTime: 30_000,
  });
  const inventory: InventoryItem[] = Array.isArray(invRes)
    ? invRes
    : ((invRes as { items?: InventoryItem[] })?.items ?? (invRes as { data?: InventoryItem[] })?.data ?? []);

  function addRow() { setRows((p) => [...p, newRow()]); }

  function changeRow(id: string, patch: Partial<Omit<NewItem, "id">>) {
    setRows((p) => p.map((r) => r.id === id ? { ...r, ...patch } : r));
  }

  function removeRow(id: string) {
    setRows((p) => p.length > 1 ? p.filter((r) => r.id !== id) : p);
  }

  function handleClose() {
    setWarehouseId(initial?.warehouse_id ?? "");
    setNotes(initial?.notes ?? "");
    setRows(initial ? rowsFrom(initial) : [newRow()]);
    onClose();
  }

  const validRows = rows.filter((r) => r.sku.trim());

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && handleClose()}
      title={editing ? `Edit ${initial.transfer_id}` : "New Transfer Request"}
      description={editing
        ? "Change products, quantities or notes. You can edit until the warehouse accepts the request."
        : "Select a warehouse, add rows and search products to fill each line."}
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={handleClose}>{editing ? "Discard" : "Cancel"}</Button>
          <Button
            size="sm" variant="primary" isLoading={loading}
            disabled={!warehouseId || validRows.length === 0}
            onClick={() => onSubmit(warehouseId, validRows, notes)}
          >
            {editing ? <>Save Changes ({validRows.length})</> : <><Plus size={13} /> Submit Request ({validRows.length})</>}
          </Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

        {/* Warehouse */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Warehouse</label>
          <select
            value={warehouseId}
            onChange={(e) => { setWarehouseId(e.target.value); setRows([newRow()]); }}
            disabled={editing}
            title={editing ? "The warehouse can't be changed. Cancel this request and raise a new one instead." : undefined}
            style={{ ...inp, fontSize: 13, padding: "7px 10px", cursor: editing ? "not-allowed" : "pointer" }}
          >
            <option value="">— Select a warehouse —</option>
            {warehouseList.map((w) => (
              <option key={w._id} value={w._id}>{w.name} ({w.code})</option>
            ))}
          </select>
        </div>

        {/* Product rows table */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Products
            </label>
            <Button size="sm" variant="ghost" onClick={addRow} disabled={!warehouseId}>
              <Plus size={11} /> Add Row
            </Button>
          </div>

          {!warehouseId ? (
            <div style={{ padding: "14px", fontSize: 12, color: "var(--mu)", textAlign: "center", border: "1px dashed var(--border)", borderRadius: 8 }}>
              Select a warehouse first
            </div>
          ) : invLoading ? (
            <div style={{ padding: "14px", fontSize: 12, color: "var(--mu)", textAlign: "center", border: "1px dashed var(--border)", borderRadius: 8 }}>
              Loading warehouse products…
            </div>
          ) : (
            <div style={{ border: "1px solid var(--border)", borderRadius: 8, overflow: "visible" }}>
              {/* Table header */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1.4fr 72px 28px", gap: 8, padding: "7px 12px", background: "var(--soft)", borderBottom: "1px solid var(--border)", borderRadius: "8px 8px 0 0" }}>
                {["Product", "SKU", "Name", "Qty", ""].map((h) => (
                  <span key={h} style={{ fontSize: 10, fontWeight: 700, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</span>
                ))}
              </div>

              {/* Rows — each ProductRow manages its own search dropdown */}
              {rows.map((row, idx) => (
                <div
                  key={row.id}
                  style={{
                    display: "grid", gridTemplateColumns: "2fr 1fr 1.4fr 72px 28px",
                    gap: 8, padding: "6px 12px", alignItems: "center",
                    borderBottom: idx < rows.length - 1 ? "1px solid var(--border-soft)" : "none",
                    position: "relative", overflow: "visible",
                  }}
                >
                  <ProductRow row={row} inventory={inventory} onChange={changeRow} onRemove={removeRow} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Notes (optional)</label>
          <textarea
            rows={2}
            placeholder="Priority notes, delivery instructions..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{ ...inp, resize: "vertical" }}
          />
        </div>
      </div>
    </Dialog>
  );
}

// ── Detail modal ───────────────────────────────────────────────────────────────

function DetailModal({
  request,
  storeId,
  warehouses,
  open,
  onClose,
  onReceive,
  onEdit,
  onCancel,
}: RequestActions & {
  request: WDTransferRequest;
  storeId: string;
  warehouses: WarehouseOption[];
  open: boolean;
  onClose: () => void;
}) {
  const [detailTab, setDetailTab] = useState<"items" | "log">("items");
  const { data: logs = [], isLoading: logsLoading } = useDarkstoreWDTransferLogs(request.transfer_id, storeId, detailTab === "log");

  const warehouseName = warehouses.find((w) => w._id === request.warehouse_id)?.name ?? request.warehouse_id;
  const step = currentStep(request.status);
  const totalUnits = request.items.reduce((s, i) => s + i.requested_qty, 0);
  const totalPacked = request.items.reduce((s, i) => s + i.packed_qty, 0);
  const totalReceived = request.items.reduce((s, i) => s + i.received_qty, 0);

  const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

  const pill = (label: string, value: string, accent?: boolean) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 90 }}>
      <span style={{ fontSize: 10, fontWeight: 700, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 700, color: accent ? "#16a34a" : "inherit" }}>{value}</span>
    </div>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={request.transfer_id}
      description={`${request.dark_store_id} ← ${warehouseName}`}
      footer={
        <div style={{ display: "flex", gap: 8, width: "100%", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 12, color: "var(--mu)" }}>
            Created {fmtDate(request.createdAt)} · by <strong>{request.requested_by}</strong>
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <Button size="sm" variant="ghost" onClick={onClose}>Close</Button>
            {canCancel(request) && onCancel && (
              <Button size="sm" variant="danger" onClick={() => { onClose(); onCancel(request); }}>
                <XCircle size={12} /> Cancel Request
              </Button>
            )}
            {canEdit(request) && onEdit && (
              <Button size="sm" variant="secondary" onClick={() => { onClose(); onEdit(request); }}>
                <Pencil size={12} /> Edit
              </Button>
            )}
            {request.status === "dispatched" && onReceive && (
              <Button size="sm" variant="primary" onClick={() => { onClose(); onReceive(request); }}>
                <CheckCircle size={12} /> Receive &amp; Verify
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Status + flow tracker */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Badge label={request.status.charAt(0).toUpperCase() + request.status.slice(1)} tone={statusTone(request.status)} />
          {request.status === "rejected" && request.notes && (
            <span style={{ fontSize: 12, color: "#dc2626" }}>Reason: {request.notes}</span>
          )}
          {request.status === "cancelled" && (
            <span style={{ fontSize: 12, color: "var(--mu)" }}>
              Cancelled{request.cancelled_by ? ` by ${request.cancelled_by}` : ""}{request.cancel_reason ? ` — ${request.cancel_reason}` : ""}
            </span>
          )}
        </div>

        {/* Step tracker — each step is clickable, opens Activity Log */}
        <div className={styles.stepTracker}>
          {FLOW_STEPS.map((s, idx) => {
            const done = request.status !== "rejected" && step > s.step;
            const current = request.status !== "rejected" && step === s.step;
            const rejected = request.status === "rejected";
            const reachable = done || current;
            return (
              <div key={s.step} className={styles.stepItem}>
                <button
                  type="button"
                  className={`${styles.stepBtn} ${reachable ? styles.stepBtnReachable : ""}`}
                  onClick={() => reachable && setDetailTab("log")}
                  title={reachable ? `View activity log for ${s.label}` : s.label}
                  disabled={!reachable}
                >
                  <div className={`${styles.stepDot} ${done ? styles.done : ""} ${current ? styles.current : ""} ${rejected && s.step <= 1 ? styles.rejected : ""}`}>
                    {done ? "✓" : s.step}
                  </div>
                  <span className={`${styles.stepLabel} ${current ? styles.stepLabelActive : ""}`}>{s.label}</span>
                </button>
                {idx < FLOW_STEPS.length - 1 && <div className={`${styles.stepLine} ${done ? styles.done : ""}`} />}
              </div>
            );
          })}
        </div>

        {/* KPI strip */}
        <div style={{ display: "flex", gap: 0, border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
          {[
            { label: "Warehouse", value: warehouseName },
            { label: "Dark Store", value: request.dark_store_id },
            { label: "SKUs", value: String(request.items.length) },
            { label: "Units Requested", value: String(totalUnits) },
            { label: "Packed", value: String(totalPacked) },
            { label: "Received", value: String(totalReceived), accent: totalReceived > 0 },
          ].map((k, i, arr) => (
            <div key={k.label} style={{
              flex: 1, padding: "10px 12px",
              borderRight: i < arr.length - 1 ? "1px solid var(--border)" : "none",
              background: i % 2 === 0 ? "var(--soft)" : "transparent",
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 3 }}>{k.label}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: k.accent ? "#16a34a" : "inherit", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.value}</div>
            </div>
          ))}
        </div>

        {/* Driver info — shown when dispatched/completed */}
        {request.driver_name && (
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "10px 14px", display: "flex", gap: 24, flexWrap: "wrap", fontSize: 12 }}>
            <div>{pill("Driver", request.driver_name)}</div>
            {request.driver_phone && <div>{pill("Phone", request.driver_phone)}</div>}
            {request.vehicle_no && <div>{pill("Vehicle", request.vehicle_no)}</div>}
            {request.dispatch_date && <div>{pill("Dispatch Date", fmtDate(request.dispatch_date))}</div>}
            {request.accepted_by && <div>{pill("Accepted By", request.accepted_by)}</div>}
          </div>
        )}

        {/* Tabs: Items / Log */}
        <div>
          <div className={styles.detailTabs}>
            <button className={`${styles.detailTab} ${detailTab === "items" ? styles.detailTabActive : ""}`} onClick={() => setDetailTab("items")}>
              Items ({request.items.length})
            </button>
            <button className={`${styles.detailTab} ${detailTab === "log" ? styles.detailTabActive : ""}`} onClick={() => setDetailTab("log")}>
              Activity Log
            </button>
          </div>

          {detailTab === "items" ? (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, marginTop: 8 }}>
              <thead>
                <tr style={{ background: "var(--soft)" }}>
                  {["SKU", "Product Name", "Requested", "Approved", "Packed", "Received"].map((h, i) => (
                    <th key={h} style={{ textAlign: i < 2 ? "left" : "right", padding: "7px 10px", fontWeight: 700, color: "var(--mu)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: "1px solid var(--border)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {request.items.map((item) => (
                  <tr key={item.sku} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                    <td style={{ padding: "8px 10px", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--mu)" }}>{item.sku}</td>
                    <td style={{ padding: "8px 10px", fontWeight: 500 }}>{item.product_name || "—"}</td>
                    <td style={{ padding: "8px 10px", textAlign: "right" }}>{item.requested_qty}</td>
                    <td style={{ padding: "8px 10px", textAlign: "right", color: item.approved_qty > 0 ? "inherit" : "var(--mu)" }}>{item.approved_qty || "—"}</td>
                    <td style={{ padding: "8px 10px", textAlign: "right", color: item.packed_qty > 0 ? "inherit" : "var(--mu)" }}>{item.packed_qty || "—"}</td>
                    <td style={{ padding: "8px 10px", textAlign: "right", color: item.received_qty > 0 ? "#16a34a" : "var(--mu)", fontWeight: item.received_qty > 0 ? 700 : 400 }}>{item.received_qty || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ marginTop: 8 }}>
              <ActionTimeline logs={logs} isLoading={logsLoading} />
            </div>
          )}
        </div>

        {/* Notes */}
        {request.notes && request.status !== "rejected" && (
          <div style={{ background: "var(--soft)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--mu)" }}>
            <strong>Notes:</strong> {request.notes}
          </div>
        )}
      </div>
    </Dialog>
  );
}

// ── Request row ────────────────────────────────────────────────────────────────

function RequestRow({
  request,
  storeId,
  warehouses,
  onReceive,
  onEdit,
  onCancel,
}: RequestActions & {
  request: WDTransferRequest;
  storeId: string;
  warehouses: WarehouseOption[];
}) {
  const [showDetail, setShowDetail] = useState(false);
  const step = currentStep(request.status);
  const totalUnits = request.items.reduce((s, i) => s + i.requested_qty, 0);

  return (
    <>
      <Card className={styles.requestRow} style={{ cursor: "pointer" }} onClick={() => setShowDetail(true)}>
        <div className={styles.rowHeader}>
          <div className={styles.rowLeft}>
            <span className={styles.transferId}>{request.transfer_id}</span>
            <Badge label={request.status.charAt(0).toUpperCase() + request.status.slice(1)} tone={statusTone(request.status)} />
          </div>
          <div className={styles.rowMeta}>
            <span>{request.items.length} SKU{request.items.length !== 1 ? "s" : ""} · {totalUnits} units</span>
            {request.dispatch_date && <span>· Dispatched {new Date(request.dispatch_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>}
            {request.driver_name && <span>· {request.driver_name}</span>}
          </div>
          <div className={styles.rowActions}>
            {canEdit(request) && onEdit && (
              <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); onEdit(request); }}>
                <Pencil size={12} /> Edit
              </Button>
            )}
            {canCancel(request) && onCancel && (
              <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); onCancel(request); }}>
                <XCircle size={12} /> Cancel
              </Button>
            )}
            {request.status === "dispatched" && onReceive && (
              <Button size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); onReceive(request); }}>
                <CheckCircle size={12} /> Receive &amp; Verify
              </Button>
            )}
            <ChevronDown size={14} style={{ color: "var(--mu)", flexShrink: 0 }} />
          </div>
        </div>

        {/* Mini step tracker on the card */}
        <div className={styles.stepTracker}>
          {FLOW_STEPS.map((s, idx) => {
            const done = request.status !== "rejected" && step > s.step;
            const current = request.status !== "rejected" && step === s.step;
            const rejected = request.status === "rejected";
            return (
              <div key={s.step} className={styles.stepItem}>
                <div className={`${styles.stepDot} ${done ? styles.done : ""} ${current ? styles.current : ""} ${rejected && s.step <= 1 ? styles.rejected : ""}`}>
                  {done ? "✓" : s.step}
                </div>
                <span className={`${styles.stepLabel} ${current ? styles.stepLabelActive : ""}`}>{s.label}</span>
                {idx < FLOW_STEPS.length - 1 && <div className={`${styles.stepLine} ${done ? styles.done : ""}`} />}
              </div>
            );
          })}
        </div>
      </Card>

      {showDetail && (
        <DetailModal
          request={request}
          storeId={storeId}
          warehouses={warehouses}
          open={showDetail}
          onClose={() => setShowDetail(false)}
          onReceive={onReceive}
          onEdit={onEdit}
          onCancel={onCancel}
        />
      )}
    </>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

export function DarkstoreTransferRequestsPage() {
  const { data: storeRecords = [] } = useStoreRecords();
  const [selectedStoreCode, setSelectedStoreCode] = useState("");

  // Auto-select first store once loaded
  const storeId = selectedStoreCode || storeRecords[0]?.code || "";

  const { data: requests = [], isLoading, isError, refetch } = useDarkstoreWDRequests(storeId);
  const createRequest = useCreateWDTransferRequest(storeId);
  const receiveTransfer = useReceiveWDTransfer(storeId);
  const updateRequest = useUpdateWDTransferRequest(storeId);
  const cancelRequest = useCancelWDTransferRequest(storeId);
  const pushToast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canCreate = can("ds-request", "create");
  const canEditRequests = can("ds-request", "edit");
  const canCancelRequests = can("ds-request", "cancel");
  const canReceive = can("ds-receive", "approve");
  const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

  const { data: warehouseRes } = useQuery({
    queryKey: ["warehouses-for-select"],
    queryFn: () => api.get<WarehouseOption[] | { data?: WarehouseOption[] }>("/api/v1/admin/warehouses"),
    staleTime: 60_000,
  });
  const warehouses: WarehouseOption[] = Array.isArray(warehouseRes)
    ? warehouseRes
    : ((warehouseRes as { data?: WarehouseOption[] })?.data ?? []);

  const [tab, setTab] = useState("Active");
  const [showNewForm, setShowNewForm] = useState(false);
  const [receiveTarget, setReceiveTarget] = useState<WDTransferRequest | null>(null);
  const [editTarget, setEditTarget] = useState<WDTransferRequest | null>(null);
  const [cancelTarget, setCancelTarget] = useState<WDTransferRequest | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  function toPayload(items: NewItem[]) {
    return items.map((i) => ({
      product_id: i.productId || undefined,
      sku: i.sku.trim(),
      product_name: i.product_name,
      requested_qty: i.requested_qty,
    }));
  }

  function duplicateSku(items: NewItem[]) {
    const seen = new Set<string>();
    for (const i of items) {
      const sku = i.sku.trim().toUpperCase();
      if (seen.has(sku)) return i.sku.trim();
      seen.add(sku);
    }
    return null;
  }

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load transfer requests." onRetry={refetch} />;

  const filtered = requests.filter((r) => (TAB_FILTERS[tab] ?? []).includes(r.status));

  const awaiting = requests.filter((r) => r.status === "dispatched").length;

  return (
    <div className={styles.page}>
      {/* Flow overview banner */}
      <Card className={styles.flowBanner}>
        <div className={styles.bannerTitle}>🏬 Dark Store Transfer Requests</div>
        <div className={styles.bannerSteps}>
          <span className={styles.activeStep}>1. Create Request</span>
          <span className={styles.arrow}>→</span>
          <span>2. Warehouse Reviews</span>
          <span className={styles.arrow}>→</span>
          <span>3. Warehouse Packs</span>
          <span className={styles.arrow}>→</span>
          <span>4. Warehouse Dispatches</span>
          <span className={styles.arrow}>→</span>
          <span className={styles.activeStep}>5. Receive &amp; Verify</span>
          <span className={styles.arrow}>→</span>
          <span className={styles.activeStep}>6. Stock Updated ✓</span>
        </div>
        {awaiting > 0 && (
          <div className={styles.awaitingBadge}>
            ⚠️ {awaiting} shipment{awaiting > 1 ? "s" : ""} awaiting receipt
          </div>
        )}
      </Card>

      <div className={styles.toolbar}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", flex: 1 }}>
          {storeRecords.length > 1 && (
            <select
              value={storeId}
              onChange={(e) => setSelectedStoreCode(e.target.value)}
              style={{ height: 32, padding: "0 10px", border: "1px solid var(--bd)", borderRadius: 6, background: "var(--bg)", color: "var(--tx)", fontSize: 13, outline: "none" }}
            >
              {storeRecords.map((s) => (
                <option key={s._id} value={s.code}>{s.name} ({s.code})</option>
              ))}
            </select>
          )}
          {storeRecords.length === 1 && (
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--mu)" }}>{storeRecords[0]!.name} ({storeRecords[0]!.code})</span>
          )}
          <Tabs value={tab} onValueChange={setTab} tabs={Object.keys(TAB_FILTERS)} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button size="sm" variant="ghost" onClick={() => refetch()}><RefreshCw size={13} /> Refresh</Button>
          {canCreate && <Button size="sm" variant="primary" onClick={() => setShowNewForm(true)} disabled={!storeId}><Plus size={13} /> New Request</Button>}
        </div>
      </div>

      <div className={styles.list}>
        {filtered.length === 0 ? (
          <div className={styles.empty}>
            {tab === "Active" ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <span>No active requests.{canCreate ? " Create one to get started." : ""}</span>
                {canCreate && <Button size="sm" variant="primary" onClick={() => setShowNewForm(true)}><Plus size={13} /> New Request</Button>}
              </div>
            ) : (
              `No ${tab.toLowerCase()} requests`
            )}
          </div>
        ) : (
          filtered.map((r) => (
            <RequestRow
              key={r.transfer_id}
              request={r}
              storeId={storeId}
              warehouses={warehouses}
              onReceive={canReceive ? (req) => setReceiveTarget(req) : undefined}
              onEdit={canEditRequests ? (req) => setEditTarget(req) : undefined}
              onCancel={canCancelRequests ? (req) => { setCancelReason(""); setCancelTarget(req); } : undefined}
            />
          ))
        )}
      </div>

      <RequestFormDialog
        open={showNewForm}
        onClose={() => setShowNewForm(false)}
        loading={createRequest.isPending}
        onSubmit={(warehouseId, items, notes) => {
          if (!warehouseId.trim()) { pushToast("Select a warehouse", "error"); return; }
          const validItems = items.filter((i) => i.sku.trim());
          if (validItems.length === 0) { pushToast("Add at least one item with a SKU", "error"); return; }
          const dup = duplicateSku(validItems);
          if (dup) { pushToast(`${dup} is listed twice. Combine it into one row.`, "error"); return; }
          createRequest.mutate(
            { warehouse_id: warehouseId, items: toPayload(validItems), notes: notes.trim() || undefined },
            {
              onSuccess: (created) => { pushToast(`${created.transfer_id} sent to the warehouse`, "success"); setShowNewForm(false); },
              onError: (err) => pushToast(`Couldn't create the request: ${errorText(err)}`, "error"),
            },
          );
        }}
      />

      {editTarget && (
        <RequestFormDialog
          key={editTarget.transfer_id}
          open
          initial={editTarget}
          onClose={() => setEditTarget(null)}
          loading={updateRequest.isPending}
          onSubmit={(_warehouseId, items, notes) => {
            const validItems = items.filter((i) => i.sku.trim());
            if (validItems.length === 0) { pushToast("Keep at least one item, or cancel the request instead", "error"); return; }
            const dup = duplicateSku(validItems);
            if (dup) { pushToast(`${dup} is listed twice. Combine it into one row.`, "error"); return; }
            updateRequest.mutate(
              { id: editTarget.transfer_id, items: toPayload(validItems), notes: notes.trim() },
              {
                onSuccess: () => { pushToast(`${editTarget.transfer_id} updated`, "success"); setEditTarget(null); },
                onError: (err) => pushToast(`Couldn't update the request: ${errorText(err)}`, "error"),
              },
            );
          }}
        />
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onOpenChange={(v) => { if (!v) setCancelTarget(null); }}
        title={`Cancel ${cancelTarget?.transfer_id ?? "request"}?`}
        description={cancelTarget?.status === "accepted"
          ? "The warehouse has already accepted this request. Cancelling stops them from packing it."
          : "The warehouse will no longer see this request. This can't be undone."}
        confirmLabel="Cancel Request"
        cancelLabel="Keep Request"
        tone="danger"
        isLoading={cancelRequest.isPending}
        confirmDisabled={cancelReason.trim().length < 3}
        onConfirm={() => {
          if (!cancelTarget) return;
          const target = cancelTarget;
          cancelRequest.mutate(
            { id: target.transfer_id, reason: cancelReason.trim() },
            {
              onSuccess: () => { pushToast(`${target.transfer_id} cancelled`, "success"); setCancelTarget(null); },
              onError: (err) => pushToast(`Couldn't cancel: ${errorText(err)}`, "error"),
            },
          );
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="wd-cancel-reason" style={{ fontSize: 11, fontWeight: 700, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Reason</label>
          <textarea
            id="wd-cancel-reason"
            rows={2}
            maxLength={300}
            placeholder="e.g. Raised by mistake, stock arrived from another source…"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            style={{ ...inp, resize: "vertical" }}
          />
        </div>
      </ConfirmDialog>

      {receiveTarget && (
        <ReceiveShipmentDialog
          request={receiveTarget}
          open={!!receiveTarget}
          onClose={() => setReceiveTarget(null)}
          loading={receiveTransfer.isPending}
          onConfirm={(items) =>
            receiveTransfer.mutate(
              { id: receiveTarget.transfer_id, items },
              {
                onSuccess: () => {
                  pushToast(`${receiveTarget.transfer_id} received — warehouse stock decreased, store stock increased`, "success");
                  setReceiveTarget(null);
                },
                onError: (err) => pushToast(`Couldn't confirm receipt: ${errorText(err)}`, "error"),
              },
            )
          }
        />
      )}
    </div>
  );
}
