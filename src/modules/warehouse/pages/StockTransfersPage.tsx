import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Eye, Plus, Trash2 } from "lucide-react";
import {
  useApproveStockTransfer,
  useCancelStockTransfer,
  useCreateStockTransfer,
  useDispatchStockTransfer,
  useReceiveStockTransfer,
  useRejectStockTransfer,
  useStockTransfers,
  useWarehouseStock,
  type StockTransfer,
  type StockTransferPriority,
  type StockTransferStatus,
} from "@/modules/warehouse/hooks/useStockTransfers";
import { useWarehouseOptions } from "@/modules/warehouse/hooks/useWarehouseOptions";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Dialog } from "@/components/ui/Dialog";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat, Tone } from "@/types/common";
import styles from "./StockTransfersPage.module.css";

type Mode = "requests" | "approvals";
type Tab = { label: string; status?: StockTransferStatus; live?: boolean };

const TABS: Record<Mode, Tab[]> = {
  requests: [
    { label: "Live", live: true },
    { label: "Pending approval", status: "pending" },
    { label: "Approved", status: "approved" },
    { label: "In transit", status: "dispatched" },
    { label: "Received", status: "received" },
    { label: "Rejected", status: "rejected" },
    { label: "Cancelled", status: "cancelled" },
  ],
  approvals: [
    { label: "Pending", status: "pending" },
    { label: "Approved", status: "approved" },
    { label: "Rejected", status: "rejected" },
    { label: "All" },
  ],
};

const STATUS_BADGE: Record<StockTransferStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending approval", tone: "amber" },
  approved: { label: "Approved", tone: "blue" },
  rejected: { label: "Rejected", tone: "red" },
  dispatched: { label: "In transit", tone: "blue" },
  received: { label: "Received", tone: "green" },
  cancelled: { label: "Cancelled", tone: "grey" },
};

const VEHICLE_RE = /^[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{0,3}[\s-]?\d{1,4}$/;
const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");
const formatDateTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const units = (t: StockTransfer) => t.lines.reduce((s, l) => s + l.qty, 0);
const route = (t: StockTransfer) => `${t.fromCode} → ${t.toCode}`;

// ─── Create transfer ──────────────────────────────────────────────────────────

interface DraftLine {
  productId: string;
  qty: string;
}

function CreateTransferDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: warehouses = [] } = useWarehouseOptions();
  const create = useCreateStockTransfer();
  const pushToast = useUiStore((s) => s.pushToast);
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [priority, setPriority] = useState<StockTransferPriority>("normal");
  const [reason, setReason] = useState("");
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [pick, setPick] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { data: stock = [], isFetching: stockLoading } = useWarehouseStock(fromId);

  useEffect(() => {
    if (open) { setFromId(""); setToId(""); setPriority("normal"); setReason(""); setLines([]); setPick(""); setError(null); }
  }, [open]);

  const stockById = useMemo(() => new Map(stock.map((s) => [s.productId, s])), [stock]);
  const available = (productId: string) => {
    const s = stockById.get(productId);
    return s ? Math.max(0, s.quantity - s.reservedQty) : 0;
  };
  const pickable = stock.filter((s) => !lines.some((l) => l.productId === s.productId) && s.quantity - s.reservedQty > 0);
  const active = warehouses.filter((w) => w.status !== false);

  function changeSource(id: string) {
    setFromId(id);
    setLines([]);
    setPick("");
    if (id === toId) setToId("");
  }

  function addLine() {
    if (!pick) return;
    setLines((ls) => [...ls, { productId: pick, qty: "1" }]);
    setPick("");
  }

  function validate(): string | null {
    if (!fromId) return "Select the source warehouse.";
    if (!toId) return "Select the destination warehouse.";
    if (fromId === toId) return "Source and destination warehouses must be different.";
    if (lines.length === 0) return "Add at least one product.";
    for (const l of lines) {
      const n = Number(l.qty);
      const s = stockById.get(l.productId);
      const label = s?.sku || s?.name || "a product";
      if (!Number.isInteger(n) || n < 1) return `Quantity for ${label} must be a whole number of at least 1.`;
      if (n > available(l.productId)) return `Only ${available(l.productId)} units of ${label} are available at the source.`;
    }
    if (reason.trim().length < 3) return "Give a reason for the transfer (at least 3 characters).";
    return null;
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate();
    if (problem) { setError(problem); return; }
    setError(null);
    create.mutate(
      { fromWarehouseId: fromId, toWarehouseId: toId, priority, reason: reason.trim(), lines: lines.map((l) => ({ productId: l.productId, qty: Number(l.qty) })) },
      {
        onSuccess: (t) => {
          pushToast(`${t.transferId} requested — ${plural(units(t), "unit")} ${route(t)}, awaiting approval`, "success");
          onClose();
        },
        onError: (err) => setError(errorText(err)),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }} title="New Warehouse Transfer" description="Move stock between warehouses. A manager approves the request before it can be dispatched.">
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.formGrid}>
          <label className={styles.label}>
            From warehouse *
            <select className={styles.input} value={fromId} onChange={(e) => changeSource(e.target.value)}>
              <option value="">— Select source —</option>
              {active.map((w) => <option key={w._id} value={w._id}>{w.name} ({w.code})</option>)}
            </select>
          </label>
          <label className={styles.label}>
            To warehouse *
            <select className={styles.input} value={toId} onChange={(e) => setToId(e.target.value)}>
              <option value="">— Select destination —</option>
              {active.filter((w) => w._id !== fromId).map((w) => <option key={w._id} value={w._id}>{w.name} ({w.code})</option>)}
            </select>
          </label>
          <label className={styles.label}>
            Priority
            <select className={styles.input} value={priority} onChange={(e) => setPriority(e.target.value as StockTransferPriority)}>
              <option value="normal">Normal</option>
              <option value="urgent">Urgent</option>
            </select>
          </label>
        </div>

        <div className={styles.label}>
          Products *
          {!fromId ? (
            <p className={styles.muted}>Select the source warehouse to pick products.</p>
          ) : (
            <div className={styles.pickRow}>
              <select className={styles.input} value={pick} onChange={(e) => setPick(e.target.value)} disabled={stockLoading}>
                <option value="">{stockLoading ? "Loading stock…" : pickable.length ? "— Pick a product —" : "No more products in stock"}</option>
                {pickable.map((s) => (
                  <option key={s.productId} value={s.productId}>{s.name} ({s.sku}) · {s.quantity - s.reservedQty} available</option>
                ))}
              </select>
              <Button type="button" size="sm" variant="secondary" onClick={addLine} disabled={!pick}>
                <Plus size={12} /> Add
              </Button>
            </div>
          )}
        </div>

        {lines.length > 0 && (
          <div className={styles.lineTable}>
            <div className={styles.lineHead}><span>Product</span><span>Available</span><span>Qty</span><span /></div>
            {lines.map((l) => {
              const s = stockById.get(l.productId);
              const over = Number(l.qty) > available(l.productId);
              return (
                <div key={l.productId} className={styles.lineRow}>
                  <span className={styles.productCell}><strong>{s?.name}</strong><small>{s?.sku}</small></span>
                  <span>{available(l.productId)}</span>
                  <span>
                    <input
                      className={styles.qtyInput}
                      type="number"
                      min={1}
                      step={1}
                      aria-label={`Quantity for ${s?.sku ?? l.productId}`}
                      value={l.qty}
                      data-invalid={over}
                      onChange={(e) => setLines((ls) => ls.map((x) => (x.productId === l.productId ? { ...x, qty: e.target.value } : x)))}
                    />
                  </span>
                  <span>
                    <button type="button" className={styles.iconBtn} aria-label={`Remove ${s?.sku ?? "line"}`} onClick={() => setLines((ls) => ls.filter((x) => x.productId !== l.productId))}>
                      <Trash2 size={13} />
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <label className={styles.label}>
          Reason *
          <textarea className={styles.textarea} rows={2} maxLength={300} value={reason} placeholder="e.g. Rebalance festive demand to Adyar" onChange={(e) => setReason(e.target.value)} />
        </label>

        {error && <p className={styles.formError}>{error}</p>}
        <div className={styles.formActions}>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" size="sm" isLoading={create.isPending} disabled={create.isPending}>Request Transfer</Button>
        </div>
      </form>
    </Dialog>
  );
}

// ─── Transfer actions ─────────────────────────────────────────────────────────

type Action = "approve" | "reject" | "cancel" | "dispatch" | "receive";

function ActionDialogs({ transfer, action, onDone }: { transfer: StockTransfer; action: Action; onDone: () => void }) {
  const pushToast = useUiStore((s) => s.pushToast);
  const approve = useApproveStockTransfer();
  const reject = useRejectStockTransfer();
  const cancel = useCancelStockTransfer();
  const dispatch = useDispatchStockTransfer();
  const receive = useReceiveStockTransfer();
  const [reason, setReason] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [received, setReceived] = useState<Record<string, string>>(() => Object.fromEntries(transfer.lines.map((l) => [l.productId, String(l.qty)])));
  const [error, setError] = useState<string | null>(null);
  const t = transfer;
  const close = (o: boolean) => { if (!o) onDone(); };
  const failed = (verb: string) => (err: unknown) => pushToast(`Couldn't ${verb} ${t.transferId}: ${errorText(err)}`, "error");

  if (action === "approve") {
    return (
      <ConfirmDialog
        open
        onOpenChange={close}
        title={`Approve ${t.transferId}?`}
        description={`${plural(units(t), "unit")} across ${plural(t.lines.length, "SKU")} will be released for dispatch from ${t.fromName} to ${t.toName}. Stock moves when it is dispatched.`}
        confirmLabel="Approve"
        isLoading={approve.isPending}
        onConfirm={() =>
          approve.mutate(t.transferId, {
            onSuccess: () => { pushToast(`${t.transferId} approved — ready to dispatch from ${t.fromCode}`, "success"); onDone(); },
            onError: failed("approve"),
          })
        }
      >
        <LineSummary transfer={t} />
      </ConfirmDialog>
    );
  }

  if (action === "reject" || action === "cancel") {
    const isReject = action === "reject";
    const mutation = isReject ? reject : cancel;
    return (
      <ConfirmDialog
        open
        onOpenChange={close}
        title={`${isReject ? "Reject" : "Cancel"} ${t.transferId}?`}
        description={isReject ? `The requester will see your reason. No stock moves.` : `The transfer is withdrawn and no stock moves.`}
        confirmLabel={isReject ? "Reject" : "Cancel Transfer"}
        cancelLabel={isReject ? "Back" : "Keep Transfer"}
        tone="danger"
        isLoading={mutation.isPending}
        confirmDisabled={reason.trim().length < 3}
        onConfirm={() =>
          mutation.mutate(
            { transferId: t.transferId, reason: reason.trim() },
            {
              onSuccess: () => { pushToast(`${t.transferId} ${isReject ? "rejected" : "cancelled"}`, "success"); onDone(); },
              onError: failed(isReject ? "reject" : "cancel"),
            },
          )
        }
      >
        <label className={styles.label}>
          Reason *
          <textarea className={styles.textarea} rows={2} maxLength={300} value={reason} placeholder="At least 3 characters" onChange={(e) => setReason(e.target.value)} />
        </label>
      </ConfirmDialog>
    );
  }

  if (action === "dispatch") {
    const vehicle = vehicleNo.trim().toUpperCase();
    return (
      <ConfirmDialog
        open
        onOpenChange={close}
        title={`Dispatch ${t.transferId}`}
        description={`${plural(units(t), "unit")} will be deducted from ${t.fromName} stock now.`}
        confirmLabel="Dispatch"
        isLoading={dispatch.isPending}
        onConfirm={() => {
          if (!VEHICLE_RE.test(vehicle)) { setError("Enter a valid vehicle number, e.g. TN 01 AB 1234."); return; }
          setError(null);
          dispatch.mutate(
            { transferId: t.transferId, vehicleNo: vehicle },
            {
              onSuccess: () => { pushToast(`${t.transferId} dispatched — ${plural(units(t), "unit")} deducted from ${t.fromCode}`, "success"); onDone(); },
              onError: failed("dispatch"),
            },
          );
        }}
      >
        <LineSummary transfer={t} />
        <label className={styles.label}>
          Vehicle number *
          <input className={styles.input} value={vehicleNo} maxLength={15} placeholder="TN 01 AB 1234" onChange={(e) => setVehicleNo(e.target.value)} />
        </label>
        {error && <p className={styles.formError}>{error}</p>}
      </ConfirmDialog>
    );
  }

  const parsed = t.lines.map((l) => ({ line: l, n: Number(received[l.productId]) }));
  const short = parsed.filter(({ line, n }) => Number.isInteger(n) && n < line.qty).length;
  return (
    <ConfirmDialog
      open
      onOpenChange={close}
      title={`Receive ${t.transferId}`}
      description={`Enter what physically arrived at ${t.toName}. Received units are added to its stock.`}
      confirmLabel="Confirm Receipt"
      isLoading={receive.isPending}
      onConfirm={() => {
        const bad = parsed.find(({ line, n }) => !Number.isInteger(n) || n < 0 || n > line.qty);
        if (bad) { setError(`Received for ${bad.line.sku || bad.line.name} must be a whole number from 0 to ${bad.line.qty}.`); return; }
        setError(null);
        receive.mutate(
          { transferId: t.transferId, lines: parsed.map(({ line, n }) => ({ productId: line.productId, receivedQty: n })) },
          {
            onSuccess: () => {
              pushToast(short ? `${t.transferId} received with ${plural(short, "short line")}` : `${t.transferId} received in full at ${t.toCode}`, "success");
              onDone();
            },
            onError: failed("receive"),
          },
        );
      }}
    >
      <div className={styles.lineTable}>
        <div className={styles.lineHead}><span>Product</span><span>Sent</span><span>Received</span><span /></div>
        {t.lines.map((l) => (
          <div key={l.productId} className={styles.lineRow}>
            <span className={styles.productCell}><strong>{l.name}</strong><small>{l.sku}</small></span>
            <span>{l.qty}</span>
            <span>
              <input
                className={styles.qtyInput}
                type="number"
                min={0}
                max={l.qty}
                step={1}
                aria-label={`Received qty for ${l.sku || l.name}`}
                value={received[l.productId] ?? ""}
                onChange={(e) => setReceived((r) => ({ ...r, [l.productId]: e.target.value }))}
              />
            </span>
            <span />
          </div>
        ))}
      </div>
      {error && <p className={styles.formError}>{error}</p>}
    </ConfirmDialog>
  );
}

function LineSummary({ transfer }: { transfer: StockTransfer }) {
  return (
    <ul className={styles.lineSummary}>
      {transfer.lines.map((l) => (
        <li key={l.productId}>
          <span>{l.name} <small>{l.sku}</small></span>
          <strong>{l.qty}{l.receivedQty !== undefined && l.receivedQty !== l.qty ? ` (received ${l.receivedQty})` : ""}</strong>
        </li>
      ))}
    </ul>
  );
}

function DetailDialog({ transfer, onClose }: { transfer: StockTransfer; onClose: () => void }) {
  const t = transfer;
  const badge = STATUS_BADGE[t.status];
  const history: Array<[string, string | undefined, string | undefined]> = [
    ["Requested", t.requestedBy, t.createdAt],
    ["Approved", t.approvedBy, t.approvedAt],
    ["Rejected", t.rejectedBy, t.rejectedAt],
    ["Dispatched", t.dispatchedBy && `${t.dispatchedBy} · ${t.vehicleNo}`, t.dispatchedAt],
    ["Received", t.receivedBy, t.receivedAt],
  ];
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }} title={`${t.transferId} · ${route(t)}`} description={`${t.fromName} to ${t.toName}`}>
      <div className={styles.detailMeta}>
        <Badge label={badge.label} tone={badge.tone} />
        {t.priority === "urgent" && <Badge label="Urgent" tone="red" />}
        <span>{plural(t.lines.length, "SKU")} · {plural(units(t), "unit")}</span>
      </div>
      <p className={styles.notes}>{t.reason}</p>
      {t.rejectReason && <p className={styles.rejectNote}>Rejected: {t.rejectReason}</p>}
      {t.cancelReason && <p className={styles.rejectNote}>Cancelled by {t.cancelledBy}: {t.cancelReason}</p>}
      <LineSummary transfer={t} />
      <ul className={styles.history}>
        {history.filter(([, by]) => by).map(([label, by, at]) => (
          <li key={label}><strong>{label}</strong> by {by} · {formatDateTime(at)}</li>
        ))}
      </ul>
    </Dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function StockTransfersPage({ mode }: { mode: Mode }) {
  const moduleId = mode === "approvals" ? "wh-transfer-approve" : "wh-transfer";
  const tabs = TABS[mode];
  const [tab, setTab] = useState<Tab>(tabs[0] ?? { label: "All" });
  const [warehouseId, setWarehouseId] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewing, setViewing] = useState<StockTransfer | null>(null);
  const [pending, setPending] = useState<{ transfer: StockTransfer; action: Action } | null>(null);
  const { can } = usePermission();
  const connected = useOpsConnection();
  const { data: warehouses = [] } = useWarehouseOptions();
  const { data, isLoading, isError, refetch, dataUpdatedAt } = useStockTransfers({
    warehouseId: warehouseId || undefined,
    status: tab.status,
    live: tab.live,
    page,
  });
  const updatedLabel = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "";

  const transfers = data?.items ?? [];
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  const kpis = useMemo((): KpiStat[] => {
    const k = data?.kpis;
    const pendingKpi = { label: mode === "approvals" ? "Pending" : "Pending approval", value: String(k?.pending ?? 0), color: k?.pending ? "var(--amber-tx)" : undefined };
    const urgent = { label: "Urgent", value: String(k?.urgent ?? 0), color: k?.urgent ? "var(--red-tx)" : undefined };
    const approved = { label: "Approved today", value: String(k?.approvedToday ?? 0) };
    return mode === "approvals"
      ? [pendingKpi, urgent, approved, { label: "Rejected today", value: String(k?.rejectedToday ?? 0) }]
      : [pendingKpi, urgent, approved, { label: "In transit", value: String(k?.inTransit ?? 0), color: k?.inTransit ? "var(--blue-tx)" : undefined }];
  }, [data, mode]);

  function actionsFor(t: StockTransfer): Array<{ action: Action; label: string; variant: "primary" | "secondary" | "danger" }> {
    if (mode === "approvals") {
      if (t.status !== "pending") return [];
      return [
        ...(can("wh-transfer-approve", "approve") ? [{ action: "approve" as const, label: "Approve", variant: "primary" as const }] : []),
        ...(can("wh-transfer-approve", "reject") ? [{ action: "reject" as const, label: "Reject", variant: "danger" as const }] : []),
      ];
    }
    const list: Array<{ action: Action; label: string; variant: "primary" | "secondary" | "danger" }> = [];
    if (t.status === "approved" && can("wh-transfer", "edit")) list.push({ action: "dispatch", label: "Dispatch", variant: "primary" });
    if (t.status === "dispatched" && can("wh-transfer", "edit")) list.push({ action: "receive", label: "Receive", variant: "primary" });
    if ((t.status === "pending" || t.status === "approved") && can("wh-transfer", "cancel")) list.push({ action: "cancel", label: "Cancel", variant: "danger" });
    return list;
  }

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId={moduleId} />

      <div className={styles.headerRow}>
        <KpiStrip kpis={kpis} moduleId={moduleId} />
        {mode === "requests" && can("wh-transfer", "create") && (
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={13} /> New Transfer
          </Button>
        )}
      </div>

      <div className={styles.filterBar}>
        <select className={styles.filterSelect} value={warehouseId} onChange={(e) => { setWarehouseId(e.target.value); setPage(1); }}>
          <option value="">All warehouses</option>
          {warehouses.map((w) => <option key={w._id} value={w._id}>{w.name} ({w.code})</option>)}
        </select>
        <span className={styles.livePill} data-live={connected ? "true" : "false"}>
          {connected ? "Live" : "Refreshing"}{updatedLabel ? ` · ${updatedLabel}` : ""}
        </span>
        <div className={styles.tabs}>
          {tabs.map((t) => (
            <button key={t.label} type="button" className={styles.tabChip} data-active={t.label === tab.label} onClick={() => { setTab(t); setPage(1); }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className={styles.muted}>Loading transfers…</p>
      ) : isError ? (
        <div className={styles.errorCard}>
          <p>Failed to load transfers.</p>
          <Button size="sm" variant="secondary" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : transfers.length === 0 ? (
        <EmptyState title={tab.live ? "No live transfers" : mode === "approvals" && tab.status === "pending" ? "No transfers waiting for approval" : "No transfers"} />
      ) : (
        <div className={styles.table}>
          <div className={styles.tableHead}>
            <span>Transfer</span><span>Route</span><span>Items</span><span>Reason</span><span>Requested</span><span>Status</span><span />
          </div>
          {transfers.map((t) => {
            const badge = STATUS_BADGE[t.status];
            return (
              <div key={t.transferId} className={styles.tableRow}>
                <span className={styles.idCell}>
                  <span className={styles.mono}>{t.transferId}</span>
                  {t.priority === "urgent" && <Badge label="Urgent" tone="red" />}
                </span>
                <span className={styles.routeCell}>{t.fromCode} <ArrowRight size={12} /> {t.toCode}</span>
                <span>{plural(t.lines.length, "SKU")} · {units(t)} u</span>
                <span className={styles.reasonCell} title={t.reason}>
                  {t.reason}
                  {t.rejectReason && <small className={styles.rejectInline}>Rejected: {t.rejectReason}</small>}
                </span>
                <span>{formatDateTime(t.createdAt)}<small>{t.requestedBy}</small></span>
                <span><Badge label={badge.label} tone={badge.tone} /></span>
                <span className={styles.actions}>
                  <Button size="sm" variant="ghost" onClick={() => setViewing(t)} aria-label={`View ${t.transferId}`}><Eye size={12} /></Button>
                  {actionsFor(t).map((a) => (
                    <Button key={a.action} size="sm" variant={a.variant} onClick={() => setPending({ transfer: t, action: a.action })}>{a.label}</Button>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {data && data.total > data.limit && (
        <div className={styles.pager}>
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span>Page {page} of {totalPages} · {data.total} transfers</span>
          <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      {mode === "requests" && <CreateTransferDialog open={createOpen} onClose={() => setCreateOpen(false)} />}
      {viewing && <DetailDialog transfer={viewing} onClose={() => setViewing(null)} />}
      {pending && <ActionDialogs key={`${pending.transfer.transferId}-${pending.action}`} transfer={pending.transfer} action={pending.action} onDone={() => setPending(null)} />}
    </div>
  );
}

export function WarehouseTransfersPage() {
  return <StockTransfersPage mode="requests" />;
}

export function TransferApprovalsPage() {
  return <StockTransfersPage mode="approvals" />;
}
