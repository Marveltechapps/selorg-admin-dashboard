import { useEffect, useMemo, useState } from "react";
import { ClipboardCheck, Plus, Search } from "lucide-react";
import {
  useStockAudits,
  useStockAudit,
  useStartStockAudit,
  useSaveStockAuditCounts,
  useSubmitStockAudit,
  useCancelStockAudit,
  type StockAudit,
  type StockAuditStatus,
  type StockAuditTarget,
} from "@/modules/shared/hooks/useStockAudits";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Dialog } from "@/components/ui/Dialog";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { ModuleId } from "@/constants/nav";
import type { KpiStat, Tone } from "@/types/common";
import styles from "./StockAuditPage.module.css";

export interface AuditLocation {
  _id: string;
  name: string;
  code: string;
}

export interface StockAuditPageConfig {
  moduleId: ModuleId;
  target: StockAuditTarget;
  /** Lower-case noun, e.g. "dark store" or "warehouse". */
  locationNoun: string;
  title: string;
}

const IN_PROGRESS_TAB = { label: "In progress", status: "in_progress" as StockAuditStatus };
const TABS: Array<{ label: string; status?: StockAuditStatus }> = [
  IN_PROGRESS_TAB,
  { label: "Submitted", status: "submitted" },
  { label: "Cancelled", status: "cancelled" },
  { label: "All" },
];

const STATUS_BADGE: Record<StockAuditStatus, { label: string; tone: Tone }> = {
  in_progress: { label: "In progress", tone: "blue" },
  submitted: { label: "Submitted", tone: "green" },
  cancelled: { label: "Cancelled", tone: "grey" },
};

const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");
const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const capitalise = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

type Counts = Record<string, string>;

function countsFrom(audit: StockAudit): Counts {
  return Object.fromEntries(audit.items.map((i) => [i.productId, i.countedQty === null ? "" : String(i.countedQty)]));
}

function parseCount(raw: string | undefined): number | null {
  if (raw === undefined || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : NaN;
}

// ─── Start audit dialog ───────────────────────────────────────────────────────

function StartAuditDialog({
  config,
  locations,
  open,
  defaultLocationId,
  onClose,
  onStarted,
}: {
  config: StockAuditPageConfig;
  locations: AuditLocation[];
  open: boolean;
  defaultLocationId: string;
  onClose: () => void;
  onStarted: (audit: StockAudit) => void;
}) {
  const startAudit = useStartStockAudit(config.target);
  const pushToast = useUiStore((s) => s.pushToast);
  const [locationId, setLocationId] = useState(defaultLocationId);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const noun = config.locationNoun;

  useEffect(() => {
    if (open) { setLocationId(defaultLocationId); setNotes(""); setError(null); }
  }, [open, defaultLocationId]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!locationId) { setError(`Select a ${noun}.`); return; }
    if (notes.length > 500) { setError("Notes can be at most 500 characters."); return; }
    setError(null);
    startAudit.mutate(
      { locationId, notes: notes.trim() || undefined },
      {
        onSuccess: (audit) => {
          pushToast(`${audit.auditId} started — ${plural(audit.items.length, "SKU")} to count at ${audit.locationName}`, "success");
          onStarted(audit);
        },
        onError: (err) => setError(errorText(err)),
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => { if (!o) onClose(); }}
      title={`Start ${config.title}`}
      description={`Snapshots the ${noun}'s current stock. Count each product, then submit to correct ${noun} stock.`}
    >
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.label}>
          {capitalise(noun)} *
          <select className={styles.input} value={locationId} onChange={(e) => setLocationId(e.target.value)} required>
            <option value="">— Select {noun} —</option>
            {locations.map((s) => (
              <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </label>
        <label className={styles.label}>
          Notes
          <textarea
            className={styles.textarea}
            value={notes}
            maxLength={500}
            rows={3}
            placeholder="e.g. Monthly cycle count, chiller section re-check"
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        {error && <p className={styles.formError}>{error}</p>}
        <div className={styles.formActions}>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" size="sm" isLoading={startAudit.isPending} disabled={startAudit.isPending}>
            Start Audit
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

// ─── Audit detail / count dialog ──────────────────────────────────────────────

function AuditDialog({ config, auditId, onClose }: { config: StockAuditPageConfig; auditId: string; onClose: () => void }) {
  const { target, moduleId, locationNoun: noun } = config;
  const { data: audit, isLoading, isError } = useStockAudit(target, auditId);
  const saveCounts = useSaveStockAuditCounts(target);
  const submitAudit = useSubmitStockAudit(target);
  const cancelAudit = useCancelStockAudit(target);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const [counts, setCounts] = useState<Counts>({});
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    if (audit) setCounts(countsFrom(audit));
  }, [audit]);

  const editable = audit?.status === "in_progress" && can(moduleId, "edit");
  const saved = useMemo(() => (audit ? countsFrom(audit) : {}), [audit]);
  const dirty = !!audit && audit.items.some((i) => (counts[i.productId] ?? "") !== saved[i.productId]);

  const live = useMemo(() => {
    if (!audit) return { counted: 0, discrepancies: 0, netVariance: 0, invalid: false };
    let counted = 0, discrepancies = 0, netVariance = 0, invalid = false;
    for (const item of audit.items) {
      const n = parseCount(counts[item.productId]);
      if (n === null) continue;
      if (Number.isNaN(n)) { invalid = true; continue; }
      counted += 1;
      if (n !== item.systemQty) discrepancies += 1;
      netVariance += n - item.systemQty;
    }
    return { counted, discrepancies, netVariance, invalid };
  }, [audit, counts]);

  const rows = useMemo(() => {
    if (!audit) return [];
    const q = query.trim().toLowerCase();
    return q ? audit.items.filter((i) => i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)) : audit.items;
  }, [audit, query]);

  if (isLoading || !audit) {
    return (
      <Dialog open onOpenChange={(o) => { if (!o) onClose(); }} title={auditId}>
        <p className={styles.muted}>{isError ? "Couldn't load this audit." : "Loading audit…"}</p>
      </Dialog>
    );
  }
  const current = audit;

  function changedLines() {
    return current.items
      .filter((i) => (counts[i.productId] ?? "") !== saved[i.productId])
      .map((i) => ({ productId: i.productId, countedQty: parseCount(counts[i.productId]) }));
  }

  async function persist(): Promise<boolean> {
    if (live.invalid) { setError("Counts must be whole numbers, 0 or more."); return false; }
    setError(null);
    if (!dirty) return true;
    try {
      await saveCounts.mutateAsync({ auditId: current.auditId, items: changedLines() });
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    }
  }

  async function handleSave() {
    if (await persist()) pushToast(`Counts saved for ${current.auditId}`, "success");
  }

  async function handleSubmitClick() {
    if (live.invalid) { setError("Counts must be whole numbers, 0 or more."); return; }
    const missing = current.items.length - live.counted;
    if (missing > 0) { setError(`${plural(missing, "product")} still need a count. Enter 0 if none are on the shelf.`); return; }
    if (await persist()) setConfirmSubmit(true);
  }

  function handleSubmitConfirm() {
    submitAudit.mutate(current.auditId, {
      onSuccess: (result) => {
        setConfirmSubmit(false);
        const adjusted = result.summary.discrepancies;
        pushToast(
          adjusted
            ? `${current.auditId} submitted — stock corrected on ${plural(adjusted, "SKU")} (net ${signed(result.summary.netVariance)})`
            : `${current.auditId} submitted — stock matched, no changes`,
          "success",
        );
        if (result.shortfalls?.length) {
          pushToast(`Reserved stock now exceeds on-hand for: ${result.shortfalls.join("; ")}`, "error");
        }
      },
      onError: (err) => { setConfirmSubmit(false); pushToast(`Couldn't submit: ${errorText(err)}`, "error"); },
    });
  }

  function handleCancelConfirm() {
    cancelAudit.mutate(
      { auditId: current.auditId, reason: cancelReason.trim() },
      {
        onSuccess: () => { pushToast(`${current.auditId} cancelled — ${noun} stock unchanged`, "success"); setCancelOpen(false); },
        onError: (err) => pushToast(`Couldn't cancel: ${errorText(err)}`, "error"),
      },
    );
  }

  const badge = STATUS_BADGE[current.status];
  const submitted = current.status === "submitted";

  return (
    <>
      <Dialog
        open
        onOpenChange={(o) => { if (!o) onClose(); }}
        title={`${current.auditId} · ${current.locationName}`}
        description={
          submitted
            ? `Submitted by ${current.submittedBy} on ${formatDate(current.submittedAt)}. This audit is locked.`
            : current.status === "cancelled"
              ? `Cancelled by ${current.cancelledBy}: ${current.cancelReason}`
              : "Enter the physical count for each product. System qty is the stock when the audit started."
        }
      >
        <div className={styles.detailMeta}>
          <Badge label={badge.label} tone={badge.tone} />
          <span>{current.locationCode}</span>
          <span>Started {formatDate(current.createdAt)} by {current.startedBy}</span>
          <span>{live.counted}/{current.items.length} counted</span>
          <span className={live.discrepancies ? styles.warnText : undefined}>{live.discrepancies} {live.discrepancies === 1 ? "discrepancy" : "discrepancies"}</span>
          <span>Net {signed(live.netVariance)}</span>
        </div>
        {current.notes && <p className={styles.notes}>{current.notes}</p>}

        {current.items.length > 8 && (
          <div className={styles.searchBox}>
            <Search size={13} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search product or SKU" />
          </div>
        )}

        <div className={styles.countTable}>
          <div className={styles.countHead} data-final={submitted}>
            <span>Product</span><span>System</span><span>Counted</span><span>Variance</span>{submitted && <span>Stock now</span>}
          </div>
          {rows.map((item) => {
            const n = parseCount(counts[item.productId]);
            const variance = n === null || Number.isNaN(n) ? null : n - item.systemQty;
            return (
              <div key={item.productId} className={styles.countRow} data-final={submitted}>
                <span className={styles.productCell}>
                  <strong>{item.name || "Unnamed product"}</strong>
                  <small>{item.sku}</small>
                </span>
                <span>{item.systemQty}</span>
                <span>
                  {editable ? (
                    <input
                      className={styles.countInput}
                      type="number"
                      min={0}
                      step={1}
                      inputMode="numeric"
                      aria-label={`Counted qty for ${item.sku || item.name}`}
                      value={counts[item.productId] ?? ""}
                      onChange={(e) => setCounts((c) => ({ ...c, [item.productId]: e.target.value }))}
                    />
                  ) : (
                    item.countedQty ?? "—"
                  )}
                </span>
                <span className={variance ? (variance < 0 ? styles.negText : styles.posText) : undefined}>
                  {variance === null ? "—" : signed(variance)}
                </span>
                {submitted && <span>{item.finalQty ?? "—"}</span>}
              </div>
            );
          })}
          {rows.length === 0 && <p className={styles.muted}>No products match "{query}".</p>}
        </div>

        {error && <p className={styles.formError}>{error}</p>}

        <div className={styles.formActions}>
          {editable && (
            <Button type="button" variant="danger" size="sm" onClick={() => { setCancelReason(""); setCancelOpen(true); }}>
              Cancel Audit
            </Button>
          )}
          <span className={styles.spacer} />
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Close</Button>
          {editable && (
            <>
              <Button type="button" variant="secondary" size="sm" onClick={handleSave} isLoading={saveCounts.isPending} disabled={!dirty || saveCounts.isPending}>
                Save Progress
              </Button>
              {can(moduleId, "approve") && (
                <Button type="button" variant="primary" size="sm" onClick={handleSubmitClick} disabled={saveCounts.isPending || submitAudit.isPending}>
                  Submit Audit
                </Button>
              )}
            </>
          )}
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirmSubmit}
        onOpenChange={(o) => { if (!o) setConfirmSubmit(false); }}
        title={`Submit ${current.auditId}?`}
        description={
          live.discrepancies
            ? `${current.locationName} stock will be corrected on ${plural(live.discrepancies, "SKU")} (net ${signed(live.netVariance)} units). The audit is then locked and can't be edited.`
            : `All ${plural(current.items.length, "SKU")} match system stock, so no stock changes. The audit is then locked and can't be edited.`
        }
        confirmLabel="Submit Audit"
        isLoading={submitAudit.isPending}
        onConfirm={handleSubmitConfirm}
      />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={(o) => { if (!o) setCancelOpen(false); }}
        title={`Cancel ${current.auditId}?`}
        description={`Counts are discarded and ${noun} stock is not changed.`}
        confirmLabel="Cancel Audit"
        cancelLabel="Keep Audit"
        tone="danger"
        isLoading={cancelAudit.isPending}
        confirmDisabled={cancelReason.trim().length < 3}
        onConfirm={handleCancelConfirm}
      >
        <label className={styles.label}>
          Reason *
          <textarea
            className={styles.textarea}
            rows={2}
            maxLength={300}
            value={cancelReason}
            placeholder="At least 3 characters"
            onChange={(e) => setCancelReason(e.target.value)}
          />
        </label>
      </ConfirmDialog>
    </>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function StockAuditPage({ config, locations }: { config: StockAuditPageConfig; locations: AuditLocation[] }) {
  const { moduleId, target, locationNoun: noun } = config;
  const [tab, setTab] = useState<{ label: string; status?: StockAuditStatus }>(IN_PROGRESS_TAB);
  const [locationId, setLocationId] = useState("");
  const [page, setPage] = useState(1);
  const [startOpen, setStartOpen] = useState(false);
  const [openAuditId, setOpenAuditId] = useState<string | null>(null);
  const { can } = usePermission();
  const connected = useOpsConnection();
  const warehouseLive = target.key === "warehouse-audits";

  const { data, isLoading, isError, refetch, dataUpdatedAt } = useStockAudits(target, { locationId: locationId || undefined, status: tab.status, page });
  const updatedLabel = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "";

  const audits = data?.items ?? [];
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  const kpis = useMemo((): KpiStat[] => {
    const k = data?.kpis;
    return [
      { label: "In progress", value: String(k?.inProgress ?? 0), color: k?.inProgress ? "var(--blue-tx)" : undefined },
      { label: "Submitted this month", value: String(k?.submittedThisMonth ?? 0) },
      { label: "SKUs audited", value: (k?.skusAudited ?? 0).toLocaleString("en-IN") },
      { label: "Discrepancies", value: String(k?.discrepancies ?? 0), color: k?.discrepancies ? "var(--amber-tx)" : undefined },
      { label: "Accuracy", value: k?.accuracyPct === null || k?.accuracyPct === undefined ? "—" : `${k.accuracyPct}%` },
    ];
  }, [data]);

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId={moduleId} />

      <div className={styles.headerRow}>
        <KpiStrip kpis={kpis} moduleId={moduleId} />
        {can(moduleId, "create") && (
          <Button variant="primary" size="sm" onClick={() => setStartOpen(true)}>
            <Plus size={13} /> Start Audit
          </Button>
        )}
      </div>

      <div className={styles.filterBar}>
        <select className={styles.filterSelect} value={locationId} onChange={(e) => { setLocationId(e.target.value); setPage(1); }}>
          <option value="">All {noun}s</option>
          {locations.map((s) => (
            <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
          ))}
        </select>
        {warehouseLive && (
          <span className={styles.livePill} data-live={connected ? "true" : "false"}>
            {connected ? "Live" : "Refreshing"}{updatedLabel ? ` · ${updatedLabel}` : ""}
          </span>
        )}
        <div className={styles.tabs}>
          {TABS.map((t) => (
            <button key={t.label} type="button" className={styles.tabChip} data-active={t.label === tab.label} onClick={() => { setTab(t); setPage(1); }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className={styles.muted}>Loading audits…</p>
      ) : isError ? (
        <div className={styles.errorCard}>
          <p>Failed to load audits.</p>
          <Button size="sm" variant="secondary" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : audits.length === 0 ? (
        <EmptyState title={`No ${tab.status ? tab.label.toLowerCase() + " " : ""}audits`} />
      ) : (
        <div className={styles.table}>
          <div className={styles.tableHead}>
            <span>Audit</span><span>{capitalise(noun)}</span><span>SKUs</span><span>Counted</span><span>Discrepancies</span><span>Net variance</span><span>Started</span><span>Status</span><span />
          </div>
          {audits.map((a) => {
            const badge = STATUS_BADGE[a.status];
            return (
              <div key={a.auditId} className={styles.tableRow}>
                <span className={styles.mono}>{a.auditId}</span>
                <span>{a.locationName} <small>({a.locationCode})</small></span>
                <span>{a.summary.skus}</span>
                <span>{a.summary.counted}/{a.summary.skus}</span>
                <span className={a.summary.discrepancies ? styles.warnText : undefined}>{a.summary.discrepancies}</span>
                <span>{signed(a.summary.netVariance)}</span>
                <span>{formatDate(a.createdAt)}</span>
                <span><Badge label={badge.label} tone={badge.tone} /></span>
                <span>
                  <Button size="sm" variant="secondary" onClick={() => setOpenAuditId(a.auditId)}>
                    <ClipboardCheck size={12} /> {a.status === "in_progress" && can(moduleId, "edit") ? "Count" : "View"}
                  </Button>
                </span>
              </div>
            );
          })}
        </div>
      )}

      {data && data.total > data.limit && (
        <div className={styles.pager}>
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span>Page {page} of {totalPages} · {data.total} audits</span>
          <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      <StartAuditDialog
        config={config}
        locations={locations}
        open={startOpen}
        defaultLocationId={locationId}
        onClose={() => setStartOpen(false)}
        onStarted={(audit) => {
          setStartOpen(false);
          setTab(IN_PROGRESS_TAB);
          setPage(1);
          setOpenAuditId(audit.auditId);
        }}
      />

      {openAuditId && <AuditDialog config={config} auditId={openAuditId} onClose={() => setOpenAuditId(null)} />}
    </div>
  );
}
