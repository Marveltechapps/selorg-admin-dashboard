import { useMemo, useState } from "react";
import { Printer, Trash2, ToggleLeft, ToggleRight, Plus, ChevronDown, ChevronUp, Barcode, Pencil } from "lucide-react";
import {
  useRacks,
  useStagingRackReport,
  useCreateStagingRack,
  useUpdateStagingRack,
  useMarkLabelPrinted,
  useDeleteStagingRack,
  isDispatchPoolRack,
  type StagingRackInput,
  type StagingRackPatch,
} from "@/modules/darkstore/hooks/useRacks";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Dialog } from "@/components/ui/Dialog";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { BarcodeLabel } from "@/components/barcode/BarcodeLabel";
import { printBarcodeLabels } from "@/lib/printBarcodes";
import type { DsRack } from "@/types/darkstore";
import type { Tone } from "@/types/common";
import styles from "./RacksPage.module.css";

function storeBarcode(rack: DsRack): string {
  const store = (rack.darkStoreCode || "STORE").trim().toUpperCase();
  const id = (rack.rackIdentifier || "RACK").trim().toUpperCase();
  const expected = `RACK-${store}-${id}`;
  const printed = (rack.barcode || "").trim().toUpperCase();
  if (printed.startsWith(`RACK-${store}-`)) return printed;
  return expected;
}

function rackIsOccupied(rack: DsRack): boolean {
  return rack.occupied > 0 || (rack.placements?.length ?? 0) > 0;
}

function compareRacks(a: DsRack, b: DsRack): number {
  const store = (a.store || "").localeCompare(b.store || "");
  if (store !== 0) return store;
  return (a.rackIdentifier || "").localeCompare(b.rackIdentifier || "", undefined, { numeric: true });
}

const TABS = ["All racks", "By store", "Near capacity", "Inactive", "Report"];
const NEAR_CAPACITY_THRESHOLD = 0.85;

const EMPTY_FORM: StagingRackInput = {
  darkStoreId: "",
  name: "",
  zone: "",
  bagSlots: 10,
  rackIdentifier: "",
};

// ─── Rack card ────────────────────────────────────────────────────────────────

function RackCard({
  rack,
  onEdit,
  onToggle,
  onPrint,
  onDelete,
}: {
  rack: DsRack;
  onEdit?: () => void;
  onToggle?: () => void;
  onPrint: () => void;
  onDelete?: () => void;
}) {
  const pct = rack.capacity > 0 ? rack.occupied / rack.capacity : 0;
  const nearCapacity = pct >= NEAR_CAPACITY_THRESHOLD;
  const isActive = rack.statusRaw === "active";
  const occupied = isActive && rackIsOccupied(rack);

  return (
    <Card className={styles.rackCard}>
      <div className={styles.cardTop}>
        <div>
          <div className={styles.rackId}>{storeBarcode(rack)}</div>
          <div className={styles.rackName}>{rack.name}</div>
        </div>
        <Badge
          label={isActive ? (occupied ? "Occupied" : "Awaiting") : rack.status.label}
          tone={isActive ? (occupied ? "blue" : "grey") : rack.status.tone}
        />
      </div>

      <div className={styles.cardMeta}>{rack.store} · {rack.darkStoreCode || "—"} · {rack.zone}</div>
      <div className={styles.cardBarcode}>
        <BarcodeLabel value={storeBarcode(rack)} />
      </div>
      <div className={styles.barcodeRow}>
        <Barcode size={10} />
        <span>{storeBarcode(rack)}</span>
        {rack.labelPrinted && <span className={styles.printedTag}>printed</span>}
      </div>

      <div className={styles.cardMeta}>
        {rack.occupied}/{rack.capacity} slots · {rack.available} available
      </div>
      {occupied && (rack.placements?.length ?? 0) > 0 && (
        <div className={styles.placementList}>
          {rack.placements!.slice(0, 3).map((placement) => (
            <div key={`${placement.rackCode}-${placement.slotNumber}`} className={styles.placementRow}>
              <span>{placement.orderId || "Order"}</span>
              <span>{placement.picker}</span>
            </div>
          ))}
          {rack.placements!.length > 3 && (
            <div className={styles.placementMore}>+{rack.placements!.length - 3} more bags</div>
          )}
        </div>
      )}

      <div className={styles.slotGrid}>
        {Array.from({ length: rack.capacity }).map((_, i) => (
          <div
            key={i}
            className={styles.slotCell}
            data-filled={i < rack.occupied}
            data-near-capacity={nearCapacity}
          />
        ))}
      </div>

      <div className={styles.cardActions}>
        <button
          type="button"
          className={styles.actionBtn}
          onClick={onPrint}
          title="Print label"
        >
          <Printer size={12} />
        </button>
        {onEdit && (
          <button type="button" className={styles.actionBtn} onClick={onEdit} title="Edit rack" aria-label="Edit rack">
            <Pencil size={12} />
          </button>
        )}
        {onToggle && (
          <button
            type="button"
            className={styles.actionBtn}
            onClick={onToggle}
            title={isActive ? "Set inactive" : "Set active"}
          >
            {isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
          </button>
        )}
        {onDelete && !isDispatchPoolRack(rack.rackIdentifier) && (
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
            onClick={onDelete}
            title="Delete rack"
            aria-label="Delete rack"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </Card>
  );
}

// ─── Print label modal ────────────────────────────────────────────────────────

function PrintLabelModal({ rack, onClose, onConfirm }: { rack: DsRack; onClose: () => void; onConfirm?: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }} title="Print Rack Label" description="Label details for this staging rack.">
      <div className={styles.printPreview}>
        <div className={styles.printBarcodeSvg}>
          <BarcodeLabel value={storeBarcode(rack)} />
        </div>
        <div className={styles.printMeta}>
          <span>{rack.store}</span>
          <span>{rack.name}</span>
          <span>{storeBarcode(rack)}</span>
          <span>Zone: {rack.zone}</span>
          <span>{rack.capacity} bag slots</span>
        </div>
      </div>
      <div className={styles.formActions}>
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
        {onConfirm && (
          <Button type="button" variant="primary" size="sm" onClick={onConfirm}>
            <Printer size={13} /> Mark as Printed
          </Button>
        )}
      </div>
    </Dialog>
  );
}

// ─── Report panel ─────────────────────────────────────────────────────────────

function ReportPanel({ darkStoreId }: { darkStoreId?: string }) {
  const { data: report, isLoading } = useStagingRackReport(darkStoreId);
  const [expanded, setExpanded] = useState<string | null>(null);

  if (isLoading) return <p className={styles.emptyMsg}>Loading report…</p>;
  if (!report) return <EmptyState title="No report data" />;

  const { summary, byStore, byZone } = report;

  return (
    <div className={styles.reportWrap}>
      <div className={styles.reportSummary}>
        {[
          { label: "Total Racks", value: summary.totalRacks },
          { label: "Active", value: summary.activeRacks },
          { label: "Inactive", value: summary.inactiveRacks },
          { label: "Total Slots", value: summary.totalSlots },
          { label: "Occupied", value: summary.totalOccupied },
          { label: "Available", value: summary.totalAvailable },
          { label: "Util %", value: `${summary.overallUtilPct}%` },
          { label: "Labels Printed", value: summary.labelsPrinted },
        ].map((s) => (
          <div key={s.label} className={styles.reportKpi}>
            <span className={styles.reportKpiVal}>{s.value}</span>
            <span className={styles.reportKpiLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className={styles.reportSection}>
        <button
          type="button"
          className={styles.reportSectionHeader}
          onClick={() => setExpanded(expanded === "store" ? null : "store")}
        >
          <span>By Dark Store</span>
          {expanded === "store" ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expanded === "store" && (
          <div className={styles.reportTable}>
            <div className={styles.reportTh}>
              <span>Store</span><span>Racks</span><span>Slots</span><span>Occupied</span><span>Available</span>
            </div>
            {byStore.map((s) => (
              <div key={s.storeCode} className={styles.reportTr}>
                <span>{s.storeName} <small>({s.storeCode})</small></span>
                <span>{s.racks}</span>
                <span>{s.slots}</span>
                <span>{s.occupied}</span>
                <span>{s.available}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.reportSection}>
        <button
          type="button"
          className={styles.reportSectionHeader}
          onClick={() => setExpanded(expanded === "zone" ? null : "zone")}
        >
          <span>By Zone</span>
          {expanded === "zone" ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expanded === "zone" && (
          <div className={styles.reportTable}>
            <div className={styles.reportTh}>
              <span>Zone</span><span>Racks</span><span>Slots</span><span>Occupied</span>
            </div>
            {byZone.map((z, i) => (
              <div key={i} className={styles.reportTr}>
                <span>{z.zone}</span>
                <span>{z.racks}</span>
                <span>{z.slots}</span>
                <span>{z.occupied}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.reportSection}>
        <button
          type="button"
          className={styles.reportSectionHeader}
          onClick={() => setExpanded(expanded === "racks" ? null : "racks")}
        >
          <span>All Racks Detail</span>
          {expanded === "racks" ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expanded === "racks" && (
          <div className={styles.reportTable}>
            <div className={styles.reportTh} style={{ gridTemplateColumns: "1fr 1fr 1fr 60px 60px 60px 50px 60px" }}>
              <span>Rack</span><span>Store</span><span>Zone</span><span>Slots</span><span>Occ</span><span>Avail</span><span>Util%</span><span>Status</span>
            </div>
            {report.racks.map((r) => (
              <div key={r.rackId} className={styles.reportTr} style={{ gridTemplateColumns: "1fr 1fr 1fr 60px 60px 60px 50px 60px" }}>
                <span>{r.name} <small>({r.rackId})</small></span>
                <span>{r.darkStoreName}</span>
                <span>{r.zone}</span>
                <span>{r.bagSlots}</span>
                <span>{r.occupiedSlots}</span>
                <span>{r.availableSlots}</span>
                <span>{r.utilPct}%</span>
                <span>{r.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function RacksPage() {
  const [tab, setTab] = useState(TABS[0]);
  const [storeId, setStoreId] = useState("");
  const [zone, setZone] = useState("");
  const [rackState, setRackState] = useState<"all" | "awaiting" | "occupied">("all");
  const connected = useOpsConnection();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: apiRacks = [], isLoading, isError, refetch, dataUpdatedAt } = useRacks(storeId ? { darkStoreId: storeId } : undefined);
  const { data: darkStores = [] } = useStoreRecords();

  const createRack = useCreateStagingRack();
  const updateRack = useUpdateStagingRack();
  const markPrinted = useMarkLabelPrinted();
  const deleteRack = useDeleteStagingRack();

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<StagingRackInput>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const [editTarget, setEditTarget] = useState<DsRack | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DsRack | null>(null);
  const [printTarget, setPrintTarget] = useState<DsRack | null>(null);
  const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");
  const rackLabel = (rack: DsRack) => `${rack.name} (${rack.darkStoreCode}-${rack.rackIdentifier})`;

  const zones = useMemo(() => {
    return [...new Set(apiRacks.map((rack) => rack.zone).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }, [apiRacks]);

  const scopedRacks = useMemo(() => {
    return apiRacks.filter((rack) => !zone || rack.zone === zone);
  }, [apiRacks, zone]);

  const visibleRacks = useMemo(() => {
    return scopedRacks
      .filter((rack) => {
        if (rackState === "awaiting") return rack.statusRaw !== "inactive" && !rackIsOccupied(rack);
        if (rackState === "occupied") return rack.statusRaw !== "inactive" && rackIsOccupied(rack);
        return true;
      })
      .sort(compareRacks);
  }, [scopedRacks, rackState]);

  const nearCapacity = useMemo(
    () => visibleRacks.filter((r) => r.statusRaw !== "inactive" && r.capacity > 0 && r.occupied / r.capacity >= NEAR_CAPACITY_THRESHOLD),
    [visibleRacks],
  );
  const inactive = useMemo(
    () => scopedRacks.filter((r) => r.statusRaw === "inactive").sort(compareRacks),
    [scopedRacks],
  );
  const storeSummaries = useMemo(() => {
    const byStore = new Map<string, DsRack[]>();
    for (const rack of scopedRacks) {
      const list = byStore.get(rack.darkStoreId) ?? [];
      list.push(rack);
      byStore.set(rack.darkStoreId, list);
    }
    return [...byStore.entries()]
      .map(([id, racks]) => {
        const occupiedRacks = racks.filter((rack) => rack.statusRaw !== "inactive" && rackIsOccupied(rack)).length;
        const inactiveCount = racks.filter((rack) => rack.statusRaw === "inactive").length;
        const status: { label: string; tone: Tone } =
          inactiveCount === racks.length
            ? { label: "Inactive", tone: "amber" }
            : occupiedRacks > 0
              ? { label: "In use", tone: "blue" }
              : { label: "Awaiting", tone: "grey" };
        return {
          id,
          store: racks[0]?.store || "Store",
          code: racks[0]?.darkStoreCode || "",
          rackCount: `${racks.length} rack${racks.length === 1 ? "" : "s"}`,
          zones: [...new Set(racks.map((rack) => rack.zone))].join(", "),
          capacity: racks.reduce((sum, rack) => sum + rack.capacity, 0),
          occupied: racks.reduce((sum, rack) => sum + rack.occupied, 0),
          available: racks.reduce((sum, rack) => sum + rack.available, 0),
          status,
        };
      })
      .sort((a, b) => a.store.localeCompare(b.store));
  }, [scopedRacks]);
  const slotTotals = useMemo(() => {
    const capacity = scopedRacks.reduce((sum, rack) => sum + rack.capacity, 0);
    const occupied = scopedRacks.reduce((sum, rack) => sum + rack.occupied, 0);
    const occupiedRacks = scopedRacks.filter((rack) => rack.statusRaw !== "inactive" && rackIsOccupied(rack)).length;
    const awaiting = scopedRacks.filter((rack) => rack.statusRaw !== "inactive" && !rackIsOccupied(rack)).length;
    return { capacity, occupied, occupiedRacks, awaiting };
  }, [scopedRacks]);
  const updatedLabel = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "";

  function openCreate() {
    setEditTarget(null);
    setForm({ ...EMPTY_FORM, darkStoreId: storeId });
    setFormError(null);
    setShowCreate(true);
  }

  function openEdit(rack: DsRack) {
    setEditTarget(rack);
    setForm({ darkStoreId: rack.darkStoreId, name: rack.name, zone: rack.zone, bagSlots: rack.capacity, rackIdentifier: rack.rackIdentifier });
    setFormError(null);
    setShowCreate(true);
  }

  function closeForm() {
    setShowCreate(false);
    setEditTarget(null);
    setForm(EMPTY_FORM);
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const zone = form.zone.trim();
    const rackIdentifier = form.rackIdentifier.trim().toUpperCase();
    if (!form.darkStoreId) { setFormError("Select a dark store."); return; }
    if (name.length < 2) { setFormError("Name must be at least 2 characters."); return; }
    if (!zone) { setFormError("Zone is required."); return; }
    if (!Number.isInteger(form.bagSlots) || form.bagSlots < 1 || form.bagSlots > 50) { setFormError("Bag slots must be a whole number from 1 to 50."); return; }
    if (!editTarget && !/^[A-Z0-9-]{1,12}$/.test(rackIdentifier)) {
      setFormError("Rack identifier can only use letters, numbers and hyphens (max 12)."); return;
    }
    setFormError(null);

    if (editTarget) {
      const patch: StagingRackPatch = {};
      if (name !== editTarget.name) patch.name = name;
      if (zone !== editTarget.zone) patch.zone = zone;
      if (form.bagSlots !== editTarget.capacity) patch.bagSlots = form.bagSlots;
      if (Object.keys(patch).length === 0) { closeForm(); return; }
      const label = rackLabel(editTarget);
      updateRack.mutate(
        { id: editTarget.id, patch },
        {
          onSuccess: () => { pushToast(`${label} updated`, "success"); closeForm(); },
          onError: (err) => setFormError(errorText(err)),
        },
      );
      return;
    }

    createRack.mutate(
      { ...form, name, zone, rackIdentifier },
      {
        onSuccess: () => {
          const store = darkStores.find((s) => s._id === form.darkStoreId);
          pushToast(`Rack ${name} (${store?.code ?? ""}-${rackIdentifier}) created`, "success");
          closeForm();
        },
        onError: (err) => setFormError(errorText(err)),
      }
    );
  }

  function handleToggle(rack: DsRack) {
    const nextStatus = rack.statusRaw === "active" ? "inactive" : "active";
    updateRack.mutate(
      { id: rack.id, patch: { status: nextStatus } },
      {
        onSuccess: () => pushToast(`${rackLabel(rack)} set ${nextStatus}`, "success"),
        onError: (err) => pushToast(`Couldn't change status: ${errorText(err)}`, "error"),
      },
    );
  }

  function handleMarkPrinted(rack: DsRack) {
    markPrinted.mutate(rack.id, {
      onSuccess: () => { pushToast(`Label for ${rackLabel(rack)} marked as printed`, "success"); setPrintTarget(null); },
      onError: (err) => pushToast(`Couldn't mark the label: ${errorText(err)}`, "error"),
    });
  }

  function printAllBarcodes() {
    const labels = visibleRacks.map((rack) => ({
      name: `${rack.store} · ${rack.name}`,
      sku: rack.darkStoreCode || rack.store,
      barcode: storeBarcode(rack),
      unit: rack.zone,
    }));
    const opened = printBarcodeLabels(labels);
    if (!opened) {
      pushToast(visibleRacks.length === 0 ? "No racks to print" : "Allow pop-ups to print rack barcodes", "error");
    }
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    const rack = pendingDelete;
    deleteRack.mutate(rack.id, {
      onSuccess: () => { pushToast(`${rackLabel(rack)} deleted`, "success"); setPendingDelete(null); },
      onError: (err) => pushToast(`Couldn't delete: ${errorText(err)}`, "error"),
    });
  }

  function renderRackGrid(list: DsRack[]) {
    if (list.length === 0) return <EmptyState title="No racks found" />;
    return (
      <div className={styles.rackGrid}>
        {list.map((r) => (
          <RackCard
            key={r.id}
            rack={r}
            onEdit={can("racks", "edit") ? () => openEdit(r) : undefined}
            onToggle={can("racks", "edit") ? () => handleToggle(r) : undefined}
            onPrint={() => setPrintTarget(r)}
            onDelete={can("racks", "delete") ? () => setPendingDelete(r) : undefined}
          />
        ))}
      </div>
    );
  }

  const tabCount: Record<string, number> = {
    "All racks": visibleRacks.length,
    "By store": storeSummaries.length,
    "Near capacity": nearCapacity.length,
    Inactive: inactive.length,
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.filterBar}>
        <select
          className={styles.filterSelect}
          value={storeId}
          onChange={(e) => {
            setStoreId(e.target.value);
            setZone("");
          }}
        >
          <option value="">All dark stores</option>
          {darkStores.map((store) => (
            <option key={store._id} value={store._id}>
              {store.name} ({store.code})
            </option>
          ))}
        </select>
        <select className={styles.filterSelect} value={zone} onChange={(e) => setZone(e.target.value)}>
          <option value="">All zones</option>
          {zones.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <select className={styles.filterSelect} value={rackState} onChange={(e) => setRackState(e.target.value as "all" | "awaiting" | "occupied")}>
          <option value="all">Awaiting and occupied</option>
          <option value="awaiting">Awaiting</option>
          <option value="occupied">Occupied</option>
        </select>
        <span className={styles.livePill} data-live={connected ? "true" : "false"}>
          {connected ? "Live" : "Refreshing"}{updatedLabel ? ` · ${updatedLabel}` : ""}
        </span>
        <div className={styles.headerActions}>
          <Button variant="secondary" size="sm" onClick={printAllBarcodes} disabled={visibleRacks.length === 0}>
            <Printer size={13} /> Print barcodes
          </Button>
          {can("racks", "create") && (
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus size={13} /> New staging rack
            </Button>
          )}
        </div>
      </div>

      <p className={styles.summaryLine}>
        {scopedRacks.length} racks · {slotTotals.awaiting} awaiting · {slotTotals.occupiedRacks} occupied · {slotTotals.occupied}/{slotTotals.capacity} slots in use
      </p>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}{tabCount[t] !== undefined ? ` (${tabCount[t]})` : ""}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className={styles.emptyMsg}>Loading racks…</p>
      ) : isError ? (
        <div className={styles.errorCard}>
          <p>Failed to load staging racks.</p>
          <Button size="sm" variant="secondary" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : tab === "Report" ? (
        <ReportPanel darkStoreId={storeId || undefined} />
      ) : tab === "By store" ? (
        <div className={styles.storeGrid}>
          {storeSummaries.length === 0 && <EmptyState title="No racks for this filter" />}
          {storeSummaries.map((s) => (
            <Card key={s.id} className={styles.storeCard}>
              <button
                type="button"
                className={styles.storePick}
                onClick={() => {
                  setStoreId(s.id);
                  setTab("All racks");
                }}
              >
                <span className={styles.storeName}>{s.store}{s.code ? ` (${s.code})` : ""}</span>
                <span className={styles.storePickHint}>View racks</span>
              </button>
              <div className={styles.cardTop}>
                <Badge label={s.status.label} tone={s.status.tone} />
              </div>
              <div className={styles.cardMeta}>{s.rackCount} · {s.zones}</div>
              <div className={styles.statRow}>
                {[
                  { label: "Capacity", value: s.capacity },
                  { label: "Occupied", value: s.occupied },
                  { label: "Available", value: s.available },
                ].map((st) => (
                  <div key={st.label} className={styles.statCell}>
                    <span className={styles.statValue}>{st.value}</span>
                    <span className={styles.statLabel}>{st.label}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      ) : tab === "Near capacity" ? (
        renderRackGrid(nearCapacity)
      ) : tab === "Inactive" ? (
        renderRackGrid(inactive)
      ) : (
        renderRackGrid(visibleRacks)
      )}

      {/* Create / edit dialog */}
      <Dialog
        open={showCreate}
        onOpenChange={(open) => { if (!open) closeForm(); }}
        title={editTarget ? `Edit ${rackLabel(editTarget)}` : "New Staging Rack"}
        description={editTarget
          ? "Store and rack identifier are fixed because they are printed on the label."
          : "All fields are required."}
      >
        <form className={styles.form} onSubmit={handleFormSubmit}>
          <div className={styles.formGrid}>
            <label className={`${styles.label} ${styles.fullWidth}`}>
              Dark Store *
              <select
                className={styles.input}
                value={form.darkStoreId}
                onChange={(e) => setForm((f) => ({ ...f, darkStoreId: e.target.value }))}
                disabled={!!editTarget}
                required
              >
                <option value="">— Select dark store —</option>
                {darkStores.map((ds) => (
                  <option key={ds._id} value={ds._id}>{ds.name} ({ds.code})</option>
                ))}
              </select>
            </label>

            <label className={styles.label}>
              Name *
              <input
                className={styles.input}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Zone A Rack 1"
                required
              />
            </label>
            <label className={styles.label}>
              Rack Identifier *
              <input
                className={styles.input}
                value={form.rackIdentifier}
                onChange={(e) => setForm((f) => ({ ...f, rackIdentifier: e.target.value.toUpperCase() }))}
                placeholder="A1"
                maxLength={12}
                disabled={!!editTarget}
                required
              />
            </label>

            <label className={styles.label}>
              Zone *
              <input
                className={styles.input}
                value={form.zone}
                onChange={(e) => setForm((f) => ({ ...f, zone: e.target.value }))}
                placeholder="Zone A"
                required
              />
            </label>
            <label className={styles.label}>
              Bag Slots (1–50) *
              <input
                className={styles.input}
                type="number"
                min={1}
                max={50}
                value={form.bagSlots}
                onChange={(e) => setForm((f) => ({ ...f, bagSlots: Number(e.target.value) }))}
                required
              />
            </label>
          </div>

          {formError && <p className={styles.formError}>{formError}</p>}

          <div className={styles.formActions}>
            <Button type="button" variant="secondary" size="sm" onClick={closeForm}>Cancel</Button>
            {editTarget ? (
              <Button type="submit" variant="primary" size="sm" isLoading={updateRack.isPending}>Save Changes</Button>
            ) : (
              <Button type="submit" variant="primary" size="sm" isLoading={createRack.isPending}>Create Rack</Button>
            )}
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(open) => { if (!open) setPendingDelete(null); }}
        title={`Delete ${pendingDelete ? rackLabel(pendingDelete) : "rack"}?`}
        description="The rack and its printed barcode stop working immediately. Racks holding bags can't be deleted."
        confirmLabel="Delete Rack"
        tone="danger"
        isLoading={deleteRack.isPending}
        onConfirm={confirmDelete}
      />

      {/* Print label modal */}
      {printTarget && (
        <PrintLabelModal
          rack={printTarget}
          onClose={() => setPrintTarget(null)}
          onConfirm={can("racks", "edit") ? () => handleMarkPrinted(printTarget) : undefined}
        />
      )}
    </div>
  );
}
