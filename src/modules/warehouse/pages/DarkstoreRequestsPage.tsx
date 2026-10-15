import { useMemo, useState } from "react";
import { CheckCircle, XCircle, Package, Truck, ChevronDown } from "lucide-react";
import {
  useWDTransferRequests,
  useAcceptWDTransfer,
  useRejectWDTransfer,
  usePackWDTransfer,
  useDispatchWDTransfer,
  useWDTransferLogs,
} from "@/modules/warehouse/hooks/useWDTransfers";
import { ActionTimeline } from "@/components/ui/ActionTimeline";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Tabs } from "@/components/ui/Tabs";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import type { KpiStat, Tone } from "@/types/common";
import type { WDTransferRequest, WDTransferItem } from "@/types/warehouse";
import styles from "./DarkstoreRequestsPage.module.css";

// ── Flow step definition ───────────────────────────────────────────────────────

const FLOW_STEPS = [
  { step: 1, label: "Requested", status: "pending", icon: "🛒" },
  { step: 2, label: "Review", status: "pending", icon: "🏭" },
  { step: 3, label: "Accepted", status: "accepted", icon: "✅" },
  { step: 4, label: "Packed", status: "packed", icon: "📦" },
  { step: 5, label: "Dispatched", status: "dispatched", icon: "🚚" },
  { step: 6, label: "Completed", status: "completed", icon: "✔️" },
] as const;

function currentStep(status: WDTransferRequest["status"]): number {
  switch (status) {
    case "pending": return 2;
    case "accepted": return 3;
    case "packed": return 4;
    case "dispatched": return 5;
    case "completed": return 6;
    case "rejected":
    case "cancelled": return 0;
    default: return 1;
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
    default: return "grey";
  }
}

const TAB_FILTERS: Record<string, WDTransferRequest["status"][]> = {
  "Action needed": ["pending", "accepted", "packed"],
  "In transit": ["dispatched"],
  "Completed": ["completed"],
  "Rejected": ["rejected"],
  "Cancelled by store": ["cancelled"],
};

// ── Accept dialog ──────────────────────────────────────────────────────────────

function qtyError(value: number, max: number, label: string): string | null {
  if (!Number.isInteger(value) || value < 0) return `${label} must be a whole number of 0 or more`;
  if (value > max) return `${label} can't exceed ${max}`;
  return null;
}

function AcceptDialog({
  request,
  open,
  onClose,
  onConfirm,
  loading,
}: {
  request: WDTransferRequest;
  open: boolean;
  onClose: () => void;
  onConfirm: (items: Array<{ sku: string; approved_qty: number }>, note?: string) => void;
  loading: boolean;
}) {
  const [qtys, setQtys] = useState<Record<string, number>>(
    Object.fromEntries(request.items.map((i) => [i.sku, i.requested_qty])),
  );
  const [note, setNote] = useState("");
  const lines = request.items.map((i) => ({ sku: i.sku, requested: i.requested_qty, approved: qtys[i.sku] ?? i.requested_qty }));
  const lineError = lines.map((l) => qtyError(l.approved, l.requested, `Approved qty for ${l.sku}`)).find(Boolean);
  const totalRequested = lines.reduce((s, l) => s + l.requested, 0);
  const totalApproved = lines.reduce((s, l) => s + (Number.isFinite(l.approved) ? l.approved : 0), 0);
  const partial = totalApproved < totalRequested;
  const error =
    lineError ??
    (totalApproved === 0 ? "Approve at least one unit, or reject the request instead." : null) ??
    (partial && note.trim().length < 3 ? "Add a note explaining why quantities were reduced." : null);

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={`${partial ? "Partially Approve" : "Approve"} Request — ${request.transfer_id}`}
      description={`${request.dark_store_id} requested ${totalRequested} units. Reduce quantities to partially approve.`}
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            size="sm"
            variant="primary"
            isLoading={loading}
            disabled={!!error}
            onClick={() => onConfirm(lines.map((l) => ({ sku: l.sku, approved_qty: l.approved })), note.trim() || undefined)}
          >
            <CheckCircle size={13} /> {partial ? `Approve ${totalApproved} of ${totalRequested}` : "Confirm Approve"}
          </Button>
        </>
      }
    >
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ borderBottom: "1px solid var(--border)" }}>
            <th style={{ textAlign: "left", padding: "6px 8px", fontWeight: 700 }}>SKU</th>
            <th style={{ textAlign: "left", padding: "6px 8px", fontWeight: 700 }}>Product</th>
            <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 700 }}>Requested</th>
            <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 700 }}>Approved Qty</th>
          </tr>
        </thead>
        <tbody>
          {request.items.map((item) => (
            <tr key={item.sku} style={{ borderBottom: "1px solid var(--border-soft)" }}>
              <td style={{ padding: "6px 8px", fontFamily: "var(--font-mono)", fontSize: 11 }}>{item.sku}</td>
              <td style={{ padding: "6px 8px" }}>{item.product_name || "—"}</td>
              <td style={{ padding: "6px 8px", textAlign: "right", color: "var(--mu)" }}>{item.requested_qty}</td>
              <td style={{ padding: "6px 8px", textAlign: "right" }}>
                <input
                  type="number"
                  min={0}
                  max={item.requested_qty}
                  aria-label={`Approved quantity for ${item.sku}`}
                  value={qtys[item.sku] ?? item.requested_qty}
                  onChange={(e) => setQtys((p) => ({ ...p, [item.sku]: Number(e.target.value) }))}
                  style={{ width: 64, fontSize: 12, padding: "3px 6px", border: "1px solid var(--border)", borderRadius: 4, textAlign: "right" }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <label className={styles.dialogField}>
        <span>Note to store {partial ? "*" : "(optional)"}</span>
        <textarea
          className={styles.dialogTextarea}
          rows={2}
          maxLength={300}
          value={note}
          placeholder={partial ? "e.g. Only 6 units in stock; balance next run" : "Optional note for the dark store"}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      {error && <p className={styles.dialogError}>{error}</p>}
    </Dialog>
  );
}

function RejectDialog({
  request,
  onClose,
  onConfirm,
  loading,
}: {
  request: WDTransferRequest;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  loading: boolean;
}) {
  const [reason, setReason] = useState("");
  const valid = reason.trim().length >= 3;
  return (
    <ConfirmDialog
      open
      onOpenChange={(v) => { if (!v) onClose(); }}
      title={`Reject ${request.transfer_id}?`}
      description={`${request.dark_store_id} will see this request as rejected along with your reason. This can't be undone.`}
      confirmLabel="Reject Request"
      tone="danger"
      isLoading={loading}
      confirmDisabled={!valid}
      onConfirm={() => onConfirm(reason.trim())}
    >
      <label className={styles.dialogField}>
        <span>Reason *</span>
        <textarea
          className={styles.dialogTextarea}
          rows={3}
          maxLength={300}
          value={reason}
          placeholder="e.g. SKU discontinued at warehouse; raise a new request next week"
          onChange={(e) => setReason(e.target.value)}
        />
      </label>
      {!valid && reason.length > 0 && <p className={styles.dialogError}>Reason must be at least 3 characters.</p>}
    </ConfirmDialog>
  );
}

// ── Pack dialog ────────────────────────────────────────────────────────────────

function PackDialog({
  request,
  open,
  onClose,
  onConfirm,
  loading,
}: {
  request: WDTransferRequest;
  open: boolean;
  onClose: () => void;
  onConfirm: (items: Array<{ sku: string; packed_qty: number }>) => void;
  loading: boolean;
}) {
  const [qtys, setQtys] = useState<Record<string, number>>(
    Object.fromEntries(request.items.map((i) => [i.sku, i.approved_qty])),
  );
  const lines = request.items.map((i) => ({ sku: i.sku, approved: i.approved_qty, packed: qtys[i.sku] ?? i.approved_qty }));
  const error =
    lines.map((l) => qtyError(l.packed, l.approved, `Packed qty for ${l.sku}`)).find(Boolean) ??
    (lines.reduce((s, l) => s + l.packed, 0) === 0 ? "Pack at least one unit." : null);

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={`Pack Items — ${request.transfer_id}`}
      description="Enter the packed quantity for each item after physical verification."
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            size="sm"
            variant="primary"
            isLoading={loading}
            disabled={!!error}
            onClick={() => onConfirm(lines.map((l) => ({ sku: l.sku, packed_qty: l.packed })))}
          >
            <Package size={13} /> Confirm Packed
          </Button>
        </>
      }
    >
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ borderBottom: "1px solid var(--border)" }}>
            <th style={{ textAlign: "left", padding: "6px 8px", fontWeight: 700 }}>SKU</th>
            <th style={{ textAlign: "left", padding: "6px 8px", fontWeight: 700 }}>Product</th>
            <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 700 }}>Approved</th>
            <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 700 }}>Packed Qty</th>
          </tr>
        </thead>
        <tbody>
          {request.items.map((item) => (
            <tr key={item.sku} style={{ borderBottom: "1px solid var(--border-soft)" }}>
              <td style={{ padding: "6px 8px", fontFamily: "var(--font-mono)", fontSize: 11 }}>{item.sku}</td>
              <td style={{ padding: "6px 8px" }}>{item.product_name || "—"}</td>
              <td style={{ padding: "6px 8px", textAlign: "right", color: "var(--mu)" }}>{item.approved_qty}</td>
              <td style={{ padding: "6px 8px", textAlign: "right" }}>
                <input
                  type="number"
                  min={0}
                  max={item.approved_qty}
                  aria-label={`Packed quantity for ${item.sku}`}
                  value={qtys[item.sku] ?? item.approved_qty}
                  onChange={(e) => setQtys((p) => ({ ...p, [item.sku]: Number(e.target.value) }))}
                  style={{ width: 64, fontSize: 12, padding: "3px 6px", border: "1px solid var(--border)", borderRadius: 4, textAlign: "right" }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {error && <p className={styles.dialogError}>{error}</p>}
    </Dialog>
  );
}

// ── Dispatch dialog ────────────────────────────────────────────────────────────

function DispatchDialog({
  request,
  open,
  onClose,
  onConfirm,
  loading,
}: {
  request: WDTransferRequest;
  open: boolean;
  onClose: () => void;
  onConfirm: (details: { driver_name: string; driver_phone: string; vehicle_no: string }) => void;
  loading: boolean;
}) {
  const [form, setForm] = useState({ driver_name: "", driver_phone: "", vehicle_no: "" });
  const [touched, setTouched] = useState(false);
  const totalUnits = request.items.reduce((s, i) => s + i.packed_qty, 0);
  const error =
    form.driver_name.trim().length < 2 ? "Enter the driver's name."
      : !/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(form.driver_phone.trim()) ? "Enter a valid 10-digit Indian mobile number."
        : !/^[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{0,3}[\s-]?\d{1,4}$/i.test(form.vehicle_no.trim()) ? "Enter a valid vehicle number, e.g. TN 01 AB 1234."
          : null;
  const submit = () => {
    setTouched(true);
    if (error) return;
    onConfirm({ driver_name: form.driver_name.trim(), driver_phone: form.driver_phone.trim(), vehicle_no: form.vehicle_no.trim().toUpperCase() });
  };

  const field = (label: string, key: keyof typeof form, placeholder: string) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontSize: 11, fontWeight: 700, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
      <input
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
        style={{ fontSize: 13, padding: "7px 10px", border: "1px solid var(--border)", borderRadius: 6 }}
      />
    </div>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={`Dispatch — ${request.transfer_id}`}
      description={`Dispatching to ${request.dark_store_id} — enter driver and vehicle details.`}
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button size="sm" variant="primary" isLoading={loading} disabled={touched && !!error} onClick={submit}>
            <Truck size={13} /> Confirm Dispatch
          </Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {field("Driver Name *", "driver_name", "e.g. Ramesh Kumar")}
        {field("Driver Phone *", "driver_phone", "e.g. +91 98765 43210")}
        {field("Vehicle No. *", "vehicle_no", "e.g. TN 01 AB 1234")}
        <div style={{ background: "var(--soft)", borderRadius: 8, padding: 10, fontSize: 12, color: "var(--mu)" }}>
          <strong>{request.items.length}</strong> SKU(s) · <strong>{totalUnits}</strong> units packed. Dispatching deducts these units
          from warehouse stock and locks the request from further edits.
        </div>
        {touched && error && <p className={styles.dialogError}>{error}</p>}
      </div>
    </Dialog>
  );
}

// ── Flow step tracker ──────────────────────────────────────────────────────────

function FlowTracker({ status }: { status: WDTransferRequest["status"] }) {
  const active = currentStep(status);
  const rejected = status === "rejected" || status === "cancelled";

  return (
    <div className={styles.flowTracker}>
      {FLOW_STEPS.map((s, idx) => {
        const done = !rejected && active > s.step;
        const current = !rejected && active === s.step;
        return (
          <div key={s.step} className={styles.flowStep}>
            <div className={`${styles.flowDot} ${done ? styles.done : ""} ${current ? styles.current : ""} ${rejected ? styles.rejected : ""}`}>
              {done ? "✓" : s.step}
            </div>
            <span className={`${styles.flowLabel} ${current ? styles.flowLabelActive : ""}`}>{s.label}</span>
            {idx < FLOW_STEPS.length - 1 && <div className={`${styles.flowLine} ${done ? styles.done : ""}`} />}
          </div>
        );
      })}
    </div>
  );
}

// ── Detail modal ───────────────────────────────────────────────────────────────

function DetailModal({
  request,
  open,
  onClose,
  onAccept,
  onPack,
  onDispatch,
  acceptLoading,
  packLoading,
  dispatchLoading,
}: {
  request: WDTransferRequest;
  open: boolean;
  onClose: () => void;
  onAccept?: () => void;
  onPack?: () => void;
  onDispatch?: () => void;
  acceptLoading: boolean;
  packLoading: boolean;
  dispatchLoading: boolean;
}) {
  const [detailTab, setDetailTab] = useState<"items" | "log">("items");
  const { data: logs = [], isLoading: logsLoading } = useWDTransferLogs(request.transfer_id, open && detailTab === "log");
  const totalRequested = request.items.reduce((s, i) => s + i.requested_qty, 0);
  const totalPacked = request.items.reduce((s, i) => s + (i.packed_qty ?? 0), 0);

  const footerActions = (
    <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
      {request.status === "pending" && onAccept && (
        <Button size="sm" variant="primary" isLoading={acceptLoading} onClick={onAccept}>
          <CheckCircle size={12} /> Approve
        </Button>
      )}
      {request.status === "accepted" && onPack && (
        <Button size="sm" variant="primary" isLoading={packLoading} onClick={onPack}>
          <Package size={12} /> Pack Items
        </Button>
      )}
      {request.status === "packed" && onDispatch && (
        <Button size="sm" variant="primary" isLoading={dispatchLoading} onClick={onDispatch}>
          <Truck size={12} /> Dispatch
        </Button>
      )}
    </div>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={request.transfer_id}
      description={`${request.dark_store_id} ← Warehouse`}
      footer={footerActions}
    >
      {/* KPI strip */}
      <div className={styles.kpiStrip}>
        <div className={styles.kpiItem}><span className={styles.kpiLabel}>Status</span><Badge label={request.status.charAt(0).toUpperCase() + request.status.slice(1)} tone={statusTone(request.status)} /></div>
        <div className={styles.kpiItem}><span className={styles.kpiLabel}>SKUs</span><span className={styles.kpiValue}>{request.items.length}</span></div>
        <div className={styles.kpiItem}><span className={styles.kpiLabel}>Requested</span><span className={styles.kpiValue}>{totalRequested}</span></div>
        <div className={styles.kpiItem}><span className={styles.kpiLabel}>Packed</span><span className={styles.kpiValue}>{totalPacked || "—"}</span></div>
        {request.dispatch_date && <div className={styles.kpiItem}><span className={styles.kpiLabel}>Dispatched</span><span className={styles.kpiValue}>{new Date(request.dispatch_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span></div>}
      </div>

      {/* Flow tracker */}
      <FlowTracker status={request.status} />

      {/* Driver info */}
      {request.driver_name && (
        <div className={styles.driverInfoModal}>
          <Truck size={12} />
          <span>Driver: <strong>{request.driver_name}</strong></span>
          {request.driver_phone && <span>· {request.driver_phone}</span>}
          {request.vehicle_no && <span>· Vehicle: <strong>{request.vehicle_no}</strong></span>}
        </div>
      )}

      {/* Tabs */}
      <div className={styles.detailTabs}>
        <button className={`${styles.detailTab} ${detailTab === "items" ? styles.detailTabActive : ""}`} onClick={() => setDetailTab("items")}>Items</button>
        <button className={`${styles.detailTab} ${detailTab === "log" ? styles.detailTabActive : ""}`} onClick={() => setDetailTab("log")}>Activity Log</button>
      </div>

      {detailTab === "items" ? (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {["SKU", "Product", "Requested", "Approved", "Packed", "Received"].map((h, i) => (
                <th key={h} style={{ textAlign: i < 2 ? "left" : "right", padding: "6px 8px", fontWeight: 700, color: "var(--mu)", fontSize: 11, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {request.items.map((item: WDTransferItem) => (
              <tr key={item.sku} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                <td style={{ padding: "6px 8px", fontFamily: "var(--font-mono)", fontSize: 11 }}>{item.sku}</td>
                <td style={{ padding: "6px 8px" }}>{item.product_name || "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right" }}>{item.requested_qty}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: item.approved_qty > 0 ? "inherit" : "var(--mu)" }}>{item.approved_qty || "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: item.packed_qty > 0 ? "inherit" : "var(--mu)" }}>{item.packed_qty || "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: item.received_qty > 0 ? "inherit" : "var(--mu)" }}>{item.received_qty || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ActionTimeline logs={logs} isLoading={logsLoading} />
      )}

      {request.reject_reason && <div className={styles.rejectReason}>Rejected: {request.reject_reason}</div>}
      {request.notes && <div className={styles.notes}>Note: {request.notes}</div>}
    </Dialog>
  );
}

// ── Request row ────────────────────────────────────────────────────────────────

function RequestRow({
  request,
  onAccept,
  onReject,
  onPack,
  onDispatch,
  acceptLoading,
  rejectLoading,
  packLoading,
  dispatchLoading,
}: {
  request: WDTransferRequest;
  onAccept?: (r: WDTransferRequest) => void;
  onReject?: (r: WDTransferRequest) => void;
  onPack?: (r: WDTransferRequest) => void;
  onDispatch?: (r: WDTransferRequest) => void;
  acceptLoading: boolean;
  rejectLoading: boolean;
  packLoading: boolean;
  dispatchLoading: boolean;
}) {
  const [detailOpen, setDetailOpen] = useState(false);
  const totalRequested = request.items.reduce((s, i) => s + i.requested_qty, 0);

  return (
    <>
      <Card className={styles.requestRow} onClick={() => setDetailOpen(true)}>
        <div className={styles.rowHeader}>
          <div className={styles.rowLeft}>
            <span className={styles.transferId}>{request.transfer_id}</span>
            <Badge label={request.status.charAt(0).toUpperCase() + request.status.slice(1)} tone={statusTone(request.status)} />
          </div>
          <div className={styles.rowMeta}>
            <span>{request.dark_store_id}</span>
            <span>·</span>
            <span>{request.items.length} SKU{request.items.length !== 1 ? "s" : ""}</span>
            <span>·</span>
            <span>{totalRequested} units requested</span>
            {request.dispatch_date && (
              <>
                <span>·</span>
                <span>Dispatched {new Date(request.dispatch_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
              </>
            )}
            {request.status === "rejected" && request.reject_reason && (
              <>
                <span>·</span>
                <span className={styles.rejectInline} title={request.reject_reason}>Reason: {request.reject_reason}</span>
              </>
            )}
          </div>
          <div className={styles.rowActions}>
            {request.status === "pending" && (
              <>
                {onAccept && (
                  <Button size="sm" variant="primary" isLoading={acceptLoading} onClick={(e) => { e.stopPropagation(); onAccept(request); }}>
                    <CheckCircle size={12} /> Approve
                  </Button>
                )}
                {onReject && (
                  <Button size="sm" variant="ghost" isLoading={rejectLoading} onClick={(e) => { e.stopPropagation(); onReject(request); }}>
                    <XCircle size={12} /> Reject
                  </Button>
                )}
              </>
            )}
            {request.status === "accepted" && onPack && (
              <Button size="sm" variant="primary" isLoading={packLoading} onClick={(e) => { e.stopPropagation(); onPack(request); }}>
                <Package size={12} /> Pack Items
              </Button>
            )}
            {request.status === "packed" && onDispatch && (
              <Button size="sm" variant="primary" isLoading={dispatchLoading} onClick={(e) => { e.stopPropagation(); onDispatch(request); }}>
                <Truck size={12} /> Dispatch
              </Button>
            )}
            <ChevronDown size={14} className={styles.rowChevron} />
          </div>
        </div>
        <FlowTracker status={request.status} />
      </Card>

      <DetailModal
        request={request}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onAccept={onAccept && (() => { setDetailOpen(false); onAccept(request); })}
        onPack={onPack && (() => { setDetailOpen(false); onPack(request); })}
        onDispatch={onDispatch && (() => { setDetailOpen(false); onDispatch(request); })}
        acceptLoading={acceptLoading}
        packLoading={packLoading}
        dispatchLoading={dispatchLoading}
      />
    </>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

export function DarkstoreRequestsPage() {
  const { data: requests = [], isLoading, isError, refetch, dataUpdatedAt } = useWDTransferRequests();
  const connected = useOpsConnection();
  const accept = useAcceptWDTransfer();
  const reject = useRejectWDTransfer();
  const pack = usePackWDTransfer();
  const dispatch = useDispatchWDTransfer();
  const pushToast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canApprove = can("wh-approvals", "approve");
  const canReject = can("wh-approvals", "reject");
  const canFulfil = can("wh-approvals", "assign");

  const [tab, setTab] = useState("Action needed");
  const [acceptTarget, setAcceptTarget] = useState<WDTransferRequest | null>(null);
  const [packTarget, setPackTarget] = useState<WDTransferRequest | null>(null);
  const [dispatchTarget, setDispatchTarget] = useState<WDTransferRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<WDTransferRequest | null>(null);

  const kpis = useMemo((): KpiStat[] => {
    const count = (...s: WDTransferRequest["status"][]) => requests.filter((r) => s.includes(r.status)).length;
    const pending = count("pending");
    const today = new Date().toDateString();
    const approvedToday = requests.filter(
      (r) => ["accepted", "packed", "dispatched", "completed"].includes(r.status) && new Date(r.updatedAt).toDateString() === today,
    ).length;
    return [
      { label: "Pending approval", value: String(pending), color: pending ? "var(--amber-tx)" : undefined },
      { label: "Approved today", value: String(approvedToday) },
      { label: "To pack / dispatch", value: String(count("accepted", "packed")), color: count("accepted", "packed") ? "var(--blue-tx)" : undefined },
      { label: "In transit", value: String(count("dispatched")) },
      { label: "Rejected", value: String(count("rejected")), color: count("rejected") ? "var(--red-tx)" : undefined },
    ];
  }, [requests]);

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load requests." onRetry={refetch} />;

  const filtered = requests.filter((r) => (TAB_FILTERS[tab] ?? []).includes(r.status));
  const failed = (what: string) => (err: Error) => pushToast(`Couldn't ${what}: ${err.message}`, "error");

  return (
    <div className={styles.page}>
      {/* Flow overview banner */}
      <Card className={styles.flowBanner}>
        <div className={styles.bannerTitle}>🏭 Goods Requests — Dark Store → Warehouse</div>
        <div className={styles.bannerSteps}>
          <span>1. Dark Store Requests</span>
          <span className={styles.arrow}>→</span>
          <span className={styles.activeStep}>2. Review &amp; Accept</span>
          <span className={styles.arrow}>→</span>
          <span className={styles.activeStep}>3. Pack Items</span>
          <span className={styles.arrow}>→</span>
          <span className={styles.activeStep}>4. Dispatch</span>
          <span className={styles.arrow}>→</span>
          <span>5. Dark Store Receives</span>
          <span className={styles.arrow}>→</span>
          <span>6. Stock Updated</span>
        </div>
      </Card>

      <KpiStrip kpis={kpis} moduleId="wh-approvals" />

      <div className={styles.toolbar}>
        <Tabs
          value={tab}
          onValueChange={setTab}
          tabs={Object.keys(TAB_FILTERS)}
        />
        <span className={styles.livePill} data-live={connected}>
          {connected ? "Live" : "Refreshing every 15s"}
          {dataUpdatedAt ? ` · ${new Date(dataUpdatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}` : ""}
        </span>
      </div>

      {filtered.length > 0 && (
        <div className={styles.list}>
          {filtered.map((r) => (
            <RequestRow
              key={r.transfer_id}
              request={r}
              onAccept={canApprove ? (req) => setAcceptTarget(req) : undefined}
              onReject={canReject ? (req) => setRejectTarget(req) : undefined}
              onPack={canFulfil ? (req) => setPackTarget(req) : undefined}
              onDispatch={canFulfil ? (req) => setDispatchTarget(req) : undefined}
              acceptLoading={accept.isPending}
              rejectLoading={reject.isPending}
              packLoading={pack.isPending}
              dispatchLoading={dispatch.isPending}
            />
          ))}
        </div>
      )}

      {acceptTarget && (
        <AcceptDialog
          request={acceptTarget}
          open={!!acceptTarget}
          onClose={() => setAcceptTarget(null)}
          loading={accept.isPending}
          onConfirm={(items, note) =>
            accept.mutate(
              { id: acceptTarget.transfer_id, items, note },
              {
                onSuccess: (res) => {
                  const approved = res.items.reduce((s, i) => s + i.approved_qty, 0);
                  const requested = res.items.reduce((s, i) => s + i.requested_qty, 0);
                  pushToast(
                    approved < requested
                      ? `${res.transfer_id} partially approved: ${approved} of ${requested} units`
                      : `${res.transfer_id} approved (${approved} units)`,
                    "success",
                  );
                  setAcceptTarget(null);
                },
                onError: failed("approve"),
              },
            )
          }
        />
      )}

      {rejectTarget && (
        <RejectDialog
          request={rejectTarget}
          onClose={() => setRejectTarget(null)}
          loading={reject.isPending}
          onConfirm={(reason) =>
            reject.mutate(
              { id: rejectTarget.transfer_id, reason },
              {
                onSuccess: () => { pushToast(`${rejectTarget.transfer_id} rejected`, "success"); setRejectTarget(null); },
                onError: failed("reject"),
              },
            )
          }
        />
      )}

      {packTarget && (
        <PackDialog
          request={packTarget}
          open={!!packTarget}
          onClose={() => setPackTarget(null)}
          loading={pack.isPending}
          onConfirm={(items) =>
            pack.mutate(
              { id: packTarget.transfer_id, items },
              {
                onSuccess: () => { pushToast(`${packTarget.transfer_id} marked as packed`, "success"); setPackTarget(null); },
                onError: failed("pack"),
              },
            )
          }
        />
      )}

      {dispatchTarget && (
        <DispatchDialog
          request={dispatchTarget}
          open={!!dispatchTarget}
          onClose={() => setDispatchTarget(null)}
          loading={dispatch.isPending}
          onConfirm={(details) =>
            dispatch.mutate(
              { id: dispatchTarget.transfer_id, details },
              {
                onSuccess: (res) => {
                  const units = res.items.reduce((s, i) => s + i.packed_qty, 0);
                  pushToast(`${res.transfer_id} dispatched: ${units} units deducted from warehouse stock`, "success");
                  setDispatchTarget(null);
                },
                onError: failed("dispatch"),
              },
            )
          }
        />
      )}
    </div>
  );
}
