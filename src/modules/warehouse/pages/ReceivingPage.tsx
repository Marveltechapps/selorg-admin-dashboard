import { useEffect, useMemo, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus, Search, Trash2 } from "lucide-react";
import {
  useGoodsReceipts,
  useCreateGoodsReceipt,
  useStartReceiving,
  useRecordReceiptLines,
  useCompleteReceipt,
  useRejectReceipt,
  type GoodsReceipt,
  type GoodsReceiptStatus,
  type CreateGoodsReceiptInput,
} from "@/modules/warehouse/hooks/useGoodsReceipts";
import { warehouseCreateService } from "@/services/warehouseCreate/warehouseCreateService";
import { api } from "@/lib/apiClient";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat, Tone } from "@/types/common";
import styles from "./ReceivingPage.module.css";

const STEPS = ["Expected", "Receiving", "Counted", "Accepted"];

const STATUS: Record<GoodsReceiptStatus, { label: string; tone: Tone }> = {
  expected: { label: "Expected", tone: "grey" },
  receiving: { label: "Receiving", tone: "blue" },
  completed: { label: "Accepted", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
  cancelled: { label: "Cancelled", tone: "grey" },
};

const TABS: Array<{ label: string; status?: GoodsReceiptStatus }> = [
  { label: "All" },
  { label: "Expected", status: "expected" },
  { label: "Receiving", status: "receiving" },
  { label: "Accepted", status: "completed" },
  { label: "Rejected", status: "rejected" },
];

const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";

function stepFor(r: GoodsReceipt): number {
  if (r.status === "completed") return 3;
  if (r.status === "receiving") return r.totals.counted === r.totals.lines ? 2 : 1;
  return 0;
}

interface CatalogProduct { _id?: string; id?: string; name?: string; sku?: string }

function useCatalogProducts(enabled: boolean, q: string) {
  return useQuery({
    queryKey: ["products-for-select", q],
    queryFn: async (): Promise<CatalogProduct[]> => {
      const res = await api.get<{ list?: CatalogProduct[]; data?: CatalogProduct[] } | CatalogProduct[]>(
        "/api/v1/admin/products",
        { q, limit: 20 },
      );
      const list = Array.isArray(res) ? res : (res.list ?? res.data ?? []);
      return list
        .map((p) => ({ ...p, _id: String(p._id ?? p.id ?? "") }))
        .filter((p) => /^[a-f0-9]{24}$/i.test(String(p._id)));
    },
    staleTime: 30_000,
    enabled: enabled && q.length >= 1,
    placeholderData: keepPreviousData,
  });
}

// ─── Create GRN dialog ────────────────────────────────────────────────────────

interface DraftLine { productId: string; name: string; sku: string; expectedQty: string; unitCost: string }

function CreateGrnDialog({
  open,
  warehouses,
  defaultWarehouseId,
  onClose,
  onCreated,
}: {
  open: boolean;
  warehouses: Array<{ _id: string; name: string; code: string; status?: boolean }>;
  defaultWarehouseId: string;
  onClose: () => void;
  onCreated: (r: GoodsReceipt) => void;
}) {
  const create = useCreateGoodsReceipt();
  const pushToast = useUiStore((s) => s.pushToast);
  const [productQuery, setProductQuery] = useState("");
  const { data: products = [], isFetching: productsLoading } = useCatalogProducts(open, productQuery);
  const [warehouseId, setWarehouseId] = useState(defaultWarehouseId);
  const [supplierName, setSupplierName] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [expectedDate, setExpectedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setWarehouseId(defaultWarehouseId);
    setSupplierName(""); setInvoiceNumber(""); setPoNumber(""); setExpectedDate(""); setNotes("");
    setLines([]); setSearch(""); setProductQuery(""); setError(null);
  }, [open, defaultWarehouseId]);

  useEffect(() => {
    const handle = window.setTimeout(() => setProductQuery(search.trim()), 250);
    return () => window.clearTimeout(handle);
  }, [search]);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const taken = new Set(lines.map((l) => l.productId));
    return products
      .filter((p) => !taken.has(String(p._id ?? p.id)))
      .filter((p) => (p.name ?? "").toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q))
      .slice(0, 8);
  }, [products, search, lines]);

  function addLine(p: CatalogProduct) {
    setLines((ls) => [...ls, { productId: String(p._id ?? p.id), name: p.name ?? "", sku: p.sku ?? "", expectedQty: "", unitCost: "" }]);
    setSearch("");
  }

  function updateLine(i: number, patch: Partial<DraftLine>) {
    setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!warehouseId) { setError("Select a warehouse."); return; }
    if (supplierName.trim().length < 2) { setError("Supplier is required."); return; }
    if (!/^[A-Za-z0-9/_-]{1,40}$/.test(invoiceNumber.trim())) { setError("Invoice number is required (letters, numbers, / - _)."); return; }
    if (lines.length === 0) { setError("Add at least one product."); return; }
    const parsed: CreateGoodsReceiptInput["lines"] = [];
    for (const l of lines) {
      const qty = Number(l.expectedQty);
      if (!Number.isInteger(qty) || qty < 1) { setError(`Enter a whole-number expected quantity for ${l.sku || l.name}.`); return; }
      const cost = l.unitCost.trim() === "" ? undefined : Number(l.unitCost);
      if (cost !== undefined && (!Number.isFinite(cost) || cost < 0)) { setError(`Unit cost for ${l.sku || l.name} must be 0 or more.`); return; }
      parsed.push({ productId: l.productId, expectedQty: qty, unitCost: cost });
    }
    setError(null);
    create.mutate(
      {
        warehouseId,
        supplierName: supplierName.trim(),
        invoiceNumber: invoiceNumber.trim(),
        poNumber: poNumber.trim() || undefined,
        expectedDate: expectedDate || undefined,
        notes: notes.trim() || undefined,
        lines: parsed,
      },
      {
        onSuccess: (r) => {
          pushToast(`${r.grnNumber} created — ${plural(r.totals.expected, "unit")} expected from ${r.supplierName}`, "success");
          onCreated(r);
        },
        onError: (err) => setError(errorText(err)),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }} title="Create GRN" description="Log a supplier delivery before it is counted at the dock. Fields marked * are required.">
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.formGrid}>
          <label className={`${styles.label} ${styles.fullWidth}`}>
            Warehouse *
            <select className={styles.input} value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} required>
              <option value="">— Select warehouse —</option>
              {warehouses.filter((w) => w.status !== false).map((w) => <option key={w._id} value={w._id}>{w.name} ({w.code})</option>)}
            </select>
          </label>
          <label className={styles.label}>
            Supplier *
            <input className={styles.input} value={supplierName} maxLength={120} onChange={(e) => setSupplierName(e.target.value)} placeholder="e.g. Koyambedu Fresh Traders" required />
          </label>
          <label className={styles.label}>
            Invoice No. *
            <input className={styles.input} value={invoiceNumber} maxLength={40} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="INV-2026-0142" required />
          </label>
          <label className={styles.label}>
            PO No.
            <input className={styles.input} value={poNumber} maxLength={40} onChange={(e) => setPoNumber(e.target.value)} placeholder="Optional" />
          </label>
          <label className={styles.label}>
            Expected Date
            <input className={styles.input} type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />
          </label>
        </div>

        <div className={styles.sectionLabel}>Products *</div>
        <div className={styles.searchBox}>
          <Search size={13} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product by name or SKU to add" />
        </div>
        {search.trim() && productsLoading && matches.length === 0 && <p className={styles.searchHint}>Searching products…</p>}
        {search.trim() && !productsLoading && productQuery === search.trim() && matches.length === 0 && (
          <p className={styles.searchHint}>No products match that name or SKU.</p>
        )}
        {matches.length > 0 && (
          <div className={styles.matchList}>
            {matches.map((p) => (
              <button key={String(p._id ?? p.id)} type="button" className={styles.matchRow} onClick={() => addLine(p)}>
                <span>{p.name}</span><small>{p.sku}</small>
              </button>
            ))}
          </div>
        )}
        {lines.length > 0 && (
          <div className={styles.draftLines}>
            <div className={styles.draftHead}><span>Product</span><span>Expected qty *</span><span>Unit cost (₹)</span><span /></div>
            {lines.map((l, i) => (
              <div key={l.productId} className={styles.draftRow}>
                <span className={styles.productCell}><strong>{l.name}</strong><small>{l.sku}</small></span>
                <input className={styles.qtyInput} type="number" min={1} step={1} aria-label={`Expected qty for ${l.sku}`} value={l.expectedQty} onChange={(e) => updateLine(i, { expectedQty: e.target.value })} />
                <input className={styles.qtyInput} type="number" min={0} step="0.01" aria-label={`Unit cost for ${l.sku}`} value={l.unitCost} onChange={(e) => updateLine(i, { unitCost: e.target.value })} />
                <button type="button" className={styles.iconBtn} aria-label={`Remove ${l.sku}`} onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        <label className={styles.label}>
          Notes
          <textarea className={styles.textarea} rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>

        {error && <p className={styles.formError}>{error}</p>}
        <div className={styles.formActions}>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" size="sm" isLoading={create.isPending} disabled={create.isPending}>Create GRN</Button>
        </div>
      </form>
    </Dialog>
  );
}

// ─── Detail panel ─────────────────────────────────────────────────────────────

type CountDraft = Record<string, { received: string; rejected: string; batch: string }>;

function draftFrom(r: GoodsReceipt): CountDraft {
  return Object.fromEntries(
    r.lines.map((l) => [String(l.productId), { received: l.receivedQty == null ? "" : String(l.receivedQty), rejected: l.rejectedQty ? String(l.rejectedQty) : "", batch: l.batchNo ?? "" }]),
  );
}

function ReceiptDetail({ receipt }: { receipt: GoodsReceipt }) {
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const start = useStartReceiving();
  const record = useRecordReceiptLines();
  const complete = useCompleteReceipt();
  const reject = useRejectReceipt();
  const [draft, setDraft] = useState<CountDraft>(() => draftFrom(receipt));
  const [error, setError] = useState<string | null>(null);
  const [confirmAccept, setConfirmAccept] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const dirtyRef = useRef(false);

  const editable = receipt.status === "receiving" && can("inbound", "edit");
  const saved = useMemo(() => draftFrom(receipt), [receipt]);
  const dirty = receipt.lines.some((l) => JSON.stringify(draft[String(l.productId)]) !== JSON.stringify(saved[String(l.productId)]));
  dirtyRef.current = dirty;

  useEffect(() => {
    if (dirtyRef.current) return;
    setDraft(draftFrom(receipt));
    setError(null);
  }, [receipt]);

  function parsedLines() {
    const out: Array<{ productId: string; receivedQty: number; rejectedQty: number; batchNo?: string }> = [];
    for (const l of receipt.lines) {
      const d = draft[l.productId];
      if (!d || d.received.trim() === "") continue;
      const received = Number(d.received);
      const rejected = d.rejected.trim() === "" ? 0 : Number(d.rejected);
      if (!Number.isInteger(received) || received < 0) throw new Error(`Received for ${l.sku || l.name} must be a whole number, 0 or more.`);
      if (!Number.isInteger(rejected) || rejected < 0) throw new Error(`Rejected for ${l.sku || l.name} must be a whole number, 0 or more.`);
      if (rejected > received) throw new Error(`Rejected for ${l.sku || l.name} can't exceed received.`);
      out.push({ productId: l.productId, receivedQty: received, rejectedQty: rejected, batchNo: d.batch.trim() || undefined });
    }
    return out;
  }

  async function save(silent = false): Promise<boolean> {
    let lines;
    try { lines = parsedLines(); } catch (err) { setError(errorText(err)); return false; }
    setError(null);
    if (!dirty) return true;
    if (lines.length === 0) return true;
    try {
      await record.mutateAsync({ grn: receipt.grnNumber, lines });
      if (!silent) pushToast(`Counts saved for ${receipt.grnNumber}`, "success");
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    }
  }

  async function handleAcceptClick() {
    const missing = receipt.lines.filter((l) => (draft[l.productId]?.received ?? "").trim() === "").length;
    if (missing) { setError(`${plural(missing, "line")} still need a received quantity. Enter 0 if nothing arrived.`); return; }
    if (await save(true)) setConfirmAccept(true);
  }

  const live = useMemo(() => {
    let received = 0, rejected = 0;
    for (const l of receipt.lines) {
      const d = draft[l.productId];
      received += Number(d?.received) || 0;
      rejected += Number(d?.rejected) || 0;
    }
    return { received, rejected, accepted: received - rejected, shortfall: Math.max(0, receipt.totals.expected - received) };
  }, [draft, receipt]);

  const step = stepFor(receipt);
  const badge = STATUS[receipt.status];

  return (
    <div className={styles.mainCol}>
      <Card className={styles.detailCard}>
        <div className={styles.detailHeader}>
          <div>
            <div className={styles.detailTitle}>{receipt.grnNumber}</div>
            <div className={styles.detailMeta}>
              {receipt.supplierName} · Invoice {receipt.invoiceNumber}{receipt.poNumber ? ` · PO ${receipt.poNumber}` : ""} · {receipt.warehouseCode}
            </div>
          </div>
          <Badge label={badge.label} tone={badge.tone} />
        </div>

        {receipt.status !== "rejected" && (
          <div className={styles.stepRow}>
            {STEPS.map((s, i) => (
              <div key={s} className={styles.step} data-done={i <= step}>
                <span className={styles.stepDot} />
                <span className={styles.stepLabel}>{s}</span>
              </div>
            ))}
          </div>
        )}
        {receipt.status === "rejected" && <p className={styles.rejectNote}>Rejected by {receipt.rejectedBy}: {receipt.rejectReason}</p>}
        {receipt.status === "completed" && (
          <p className={styles.doneNote}>Accepted by {receipt.completedBy} on {formatDate(receipt.completedAt)} — {plural(receipt.totals.accepted, "unit")} added to {receipt.warehouseCode} stock.</p>
        )}

        <div className={styles.totalsGrid}>
          {[
            ["Expected", receipt.totals.expected],
            ["Received", editable ? live.received : receipt.totals.received],
            ["Accepted", editable ? live.accepted : receipt.totals.accepted],
            ["Rejected", editable ? live.rejected : receipt.totals.rejected],
            ["Short", editable ? live.shortfall : receipt.totals.shortfall],
          ].map(([label, value]) => (
            <div key={label as string} className={styles.totalCell}>
              <span className={styles.totalValue} data-tone={(label === "Rejected" || label === "Short") && Number(value) > 0 ? "amber" : undefined}>{value}</span>
              <span className={styles.totalLabel}>{label}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className={styles.linesCard}>
        <div className={styles.linesTitle}>Line verification — expected vs received</div>
        <div className={styles.lineTable}>
          <div className={styles.lineHead}><span>Product</span><span>Expected</span><span>Received</span><span>Rejected</span><span>Accepted</span><span>Batch</span></div>
          {receipt.lines.map((l) => {
            const d = draft[l.productId] ?? { received: "", rejected: "", batch: "" };
            const received = d.received.trim() === "" ? null : Number(d.received);
            const accepted = received === null ? null : received - (Number(d.rejected) || 0);
            return (
              <div key={l.productId} className={styles.lineRow}>
                <span className={styles.productCell}><strong>{l.name || "Unnamed product"}</strong><small>{l.sku}</small></span>
                <span>{l.expectedQty}</span>
                {editable ? (
                  <>
                    <input className={styles.qtyInput} type="number" min={0} step={1} aria-label={`Received qty for ${l.sku}`} value={d.received} onChange={(e) => setDraft((x) => ({ ...x, [l.productId]: { ...d, received: e.target.value } }))} />
                    <input className={styles.qtyInput} type="number" min={0} step={1} aria-label={`Rejected qty for ${l.sku}`} value={d.rejected} onChange={(e) => setDraft((x) => ({ ...x, [l.productId]: { ...d, rejected: e.target.value } }))} />
                    <span className={accepted !== null && accepted < l.expectedQty ? styles.warnText : undefined}>{accepted ?? "—"}</span>
                    <input className={styles.batchInput} maxLength={40} aria-label={`Batch for ${l.sku}`} value={d.batch} onChange={(e) => setDraft((x) => ({ ...x, [l.productId]: { ...d, batch: e.target.value } }))} />
                  </>
                ) : (
                  <>
                    <span>{l.receivedQty ?? "—"}</span>
                    <span>{l.rejectedQty ?? "—"}</span>
                    <span>{l.acceptedQty ?? "—"}</span>
                    <span>{l.batchNo || "—"}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>
        {error && <p className={styles.formError}>{error}</p>}
      </Card>

      <div className={styles.actionBar}>
        {receipt.status === "expected" && can("inbound", "edit") && (
          <Button size="sm" variant="primary" isLoading={start.isPending} disabled={start.isPending} onClick={() =>
            start.mutate(receipt.grnNumber, {
              onSuccess: () => pushToast(`Receiving started for ${receipt.grnNumber}`, "success"),
              onError: (err) => pushToast(`Couldn't start receiving: ${errorText(err)}`, "error"),
            })
          }>Start Receiving</Button>
        )}
        {editable && (
          <Button size="sm" variant="secondary" isLoading={record.isPending} disabled={!dirty || record.isPending} onClick={() => save()}>Save Counts</Button>
        )}
        {receipt.status === "receiving" && can("inbound", "approve") && (
          <Button size="sm" variant="primary" disabled={record.isPending || complete.isPending} onClick={handleAcceptClick}>Accept &amp; Post Stock</Button>
        )}
        {(receipt.status === "expected" || receipt.status === "receiving") && can("inbound", "reject") && (
          <Button size="sm" variant="danger" onClick={() => { setRejectReason(""); setRejectOpen(true); }}>Reject GRN</Button>
        )}
      </div>

      <ConfirmDialog
        open={confirmAccept}
        onOpenChange={(o) => { if (!o) setConfirmAccept(false); }}
        title={`Accept ${receipt.grnNumber}?`}
        description={`${plural(live.accepted, "unit")} will be added to ${receipt.warehouseCode} stock${live.rejected ? `, ${live.rejected} rejected` : ""}${live.shortfall ? `, ${live.shortfall} short against the invoice` : ""}. The GRN is then locked.`}
        confirmLabel="Accept & Post Stock"
        isLoading={complete.isPending}
        onConfirm={() =>
          complete.mutate(receipt.grnNumber, {
            onSuccess: (r) => { setConfirmAccept(false); pushToast(`${r.grnNumber} accepted — ${plural(r.totals.accepted, "unit")} added to ${r.warehouseCode} stock`, "success"); },
            onError: (err) => { setConfirmAccept(false); pushToast(`Couldn't accept: ${errorText(err)}`, "error"); },
          })
        }
      />

      <ConfirmDialog
        open={rejectOpen}
        onOpenChange={(o) => { if (!o) setRejectOpen(false); }}
        title={`Reject ${receipt.grnNumber}?`}
        description="Nothing is added to stock. Use this when the whole delivery is refused."
        confirmLabel="Reject GRN"
        cancelLabel="Keep GRN"
        tone="danger"
        isLoading={reject.isPending}
        confirmDisabled={rejectReason.trim().length < 3}
        onConfirm={() =>
          reject.mutate({ grn: receipt.grnNumber, reason: rejectReason.trim() }, {
            onSuccess: () => { setRejectOpen(false); pushToast(`${receipt.grnNumber} rejected`, "success"); },
            onError: (err) => pushToast(`Couldn't reject: ${errorText(err)}`, "error"),
          })
        }
      >
        <label className={styles.label}>
          Reason *
          <textarea className={styles.textarea} rows={2} maxLength={300} value={rejectReason} placeholder="At least 3 characters" onChange={(e) => setRejectReason(e.target.value)} />
        </label>
      </ConfirmDialog>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ReceivingPage() {
  const { can } = usePermission();
  const connected = useOpsConnection();
  const [warehouseId, setWarehouseId] = useState("");
  const [tab, setTab] = useState<{ label: string; status?: GoodsReceiptStatus }>({ label: "All" });
  const [selected, setSelected] = useState<string | undefined>();
  const [createOpen, setCreateOpen] = useState(false);

  const { data: whRes } = useQuery({
    queryKey: ["warehouses-list", "receiving"],
    queryFn: () => warehouseCreateService.list({ limit: 100, type: "warehouse" }),
    staleTime: 60_000,
  });
  const warehouses = (whRes?.data ?? []).filter((w) => w.type === "warehouse");
  const { data, isLoading, isError, refetch, dataUpdatedAt } = useGoodsReceipts({ warehouseId: warehouseId || undefined, status: tab.status });
  const receipts = data?.items ?? [];

  useEffect(() => {
    if (receipts.length && !receipts.some((r) => r.grnNumber === selected)) setSelected(receipts[0]!.grnNumber);
  }, [receipts, selected]);

  const kpis = useMemo((): KpiStat[] => {
    const k = data?.kpis;
    return [
      { label: "Expected", value: String(k?.expected ?? 0) },
      { label: "Receiving", value: String(k?.receiving ?? 0), color: k?.receiving ? "var(--blue-tx)" : undefined },
      { label: "Accepted today", value: String(k?.completedToday ?? 0) },
      { label: "Units received today", value: (k?.unitsReceivedToday ?? 0).toLocaleString("en-IN") },
      { label: "Rejected", value: String(k?.rejected ?? 0), color: k?.rejected ? "var(--red-tx)" : undefined },
    ];
  }, [data]);

  const current = receipts.find((r) => r.grnNumber === selected);

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="inbound" />

      <div className={styles.liveRow}>
        <span className={styles.livePill} data-live={connected}>
          {connected ? "Live receiving" : "Refreshing every 10s"}
          {dataUpdatedAt ? ` · ${new Date(dataUpdatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : ""}
        </span>
      </div>

      <div className={styles.headerRow}>
        <KpiStrip kpis={kpis} moduleId="inbound" />
        {can("inbound", "create") && (
          <Button size="sm" variant="primary" onClick={() => setCreateOpen(true)}><Plus size={13} /> Create GRN</Button>
        )}
      </div>

      <div className={styles.filterBar}>
        <select className={styles.filterSelect} value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
          <option value="">All warehouses</option>
          {warehouses.map((w) => <option key={w._id} value={w._id}>{w.name} ({w.code})</option>)}
        </select>
        {TABS.map((t) => (
          <button key={t.label} type="button" className={styles.tabChip} data-active={t.label === tab.label} onClick={() => setTab(t)}>{t.label}</button>
        ))}
      </div>

      {isLoading ? (
        <CardSkeleton />
      ) : isError ? (
        <ErrorState message="Couldn't load the receiving queue." onRetry={() => refetch()} />
      ) : receipts.length === 0 ? (
        <EmptyState title="No GRNs here yet" />
      ) : (
        <div className={styles.board}>
          <Card className={styles.queueCard}>
            <div className={styles.queueTitle}>Receiving queue</div>
            <div className={styles.queueList}>
              {receipts.map((r) => {
                const pct = r.totals.expected ? Math.min(100, Math.round((r.totals.received / r.totals.expected) * 100)) : 0;
                return (
                  <button key={r.grnNumber} type="button" className={styles.queueRow} data-selected={r.grnNumber === selected} onClick={() => setSelected(r.grnNumber)}>
                    <div className={styles.queueRefRow}>
                      <span className={styles.queueRef}>{r.grnNumber}</span>
                      <Badge label={STATUS[r.status].label} tone={STATUS[r.status].tone} />
                    </div>
                    <div className={styles.queueMeta}>{r.supplierName} · {r.warehouseCode} · {formatDate(r.createdAt)}</div>
                    <div className={styles.queueBar}><div className={styles.queueBarFill} style={{ width: `${pct}%` }} /></div>
                  </button>
                );
              })}
            </div>
          </Card>
          {current && <ReceiptDetail key={current.grnNumber} receipt={current} />}
        </div>
      )}

      <CreateGrnDialog
        open={createOpen}
        warehouses={warehouses}
        defaultWarehouseId={warehouseId}
        onClose={() => setCreateOpen(false)}
        onCreated={(r) => { setCreateOpen(false); setTab({ label: "All" }); setSelected(r.grnNumber); }}
      />
    </div>
  );
}
