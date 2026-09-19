import { useMemo, useState, useCallback } from "react";
import { Users, UserPlus, UserMinus, Plus, CalendarDays } from "lucide-react";
import {
  useRoster,
  useFillGap,
  useAssignToShift,
  useRemoveFromShift,
  useAvailablePickers,
} from "@/modules/workforce/hooks/useRoster";
import { useShiftTemplates } from "@/modules/workforce/hooks/useShifts";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { RosterEntry, RosterKpis } from "@/types/workforce";
import type { KpiStat } from "@/types/common";
import styles from "./RosterPage.module.css";

const CONFIG = WORKFORCE_CONFIGS.roster;

function buildKpiStats(kpis: RosterKpis): KpiStat[] {
  return [
    { label: "Rostered", value: String(kpis.rosteredToday) },
    { label: "Confirmed", value: String(kpis.confirmed) },
    { label: "Unfilled", value: String(kpis.unfilled), color: kpis.unfilled > 0 ? "var(--amber-tx)" : undefined },
    { label: "No-shows", value: String(kpis.noShows), color: kpis.noShows > 0 ? "var(--red-tx)" : undefined },
    { label: "Swap requests", value: String(kpis.swapRequests) },
    { label: "Fill rate", value: `${kpis.fillRate}%` },
  ];
}

// ─── Picker chip list with remove buttons ────────────────────────────────────

function PickerChipList({
  pickers,
  shiftName,
  canAssign,
}: {
  pickers: { id: string; name: string }[];
  shiftName: string;
  canAssign: boolean;
}) {
  const remove = useRemoveFromShift();
  const pushToast = useUiStore((s) => s.pushToast);
  const [removingId, setRemovingId] = useState<string | undefined>();

  function handleRemove(pickerId: string, name: string) {
    setRemovingId(pickerId);
    remove.mutate(
      { pickerId, shiftName },
      {
        onSuccess: () => { pushToast(`${name} removed from ${shiftName}`, "success"); setRemovingId(undefined); },
        onError: () => { pushToast("Couldn't remove picker", "error"); setRemovingId(undefined); },
      }
    );
  }

  return (
    <div className={styles.pickerList}>
      {pickers.map((p) => (
        <div key={p.id} className={styles.pickerChip}>
          <span>{p.name}</span>
          {canAssign ? (
            <button
              type="button"
              className={styles.pickerChipRemove}
              disabled={remove.isPending && removingId === p.id}
              onClick={() => handleRemove(p.id, p.name)}
              title={`Remove ${p.name} from ${shiftName}`}
            >
              ×
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

// ─── Assign Picker Dialog ─────────────────────────────────────────────────────

function AssignPickerDialog({
  open,
  shiftName,
  shiftTime,
  rosterDate,
  onClose,
}: {
  open: boolean;
  shiftName: string;
  shiftTime?: string;
  rosterDate?: string;
  onClose: () => void;
}) {
  const { data: pickers, isLoading } = useAvailablePickers(shiftName, open);
  const assign = useAssignToShift();
  const remove = useRemoveFromShift();
  const pushToast = useUiStore((s) => s.pushToast);
  const [search, setSearch] = useState("");
  const [pendingId, setPendingId] = useState<string | undefined>();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkPending, setBulkPending] = useState(false);

  const filtered = useMemo(
    () =>
      (pickers ?? []).filter(
        (p) =>
          !search ||
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          (p.phone ?? "").includes(search)
      ),
    [pickers, search]
  );

  // Pickers eligible for bulk assign (not already assigned, not in another shift)
  const assignable = useMemo(() => filtered.filter((p) => !p.alreadyAssigned && !p.currentShift), [filtered]);
  const allSelected = assignable.length > 0 && assignable.every((p) => selected.has(p.id));

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(assignable.map((p) => p.id)));
    }
  }

  async function handleBulkAssign() {
    const ids = [...selected];
    if (!ids.length) return;
    setBulkPending(true);
    let ok = 0;
    for (const pickerId of ids) {
      await new Promise<void>((resolve) => {
        assign.mutate(
          { pickerId, shiftName, shiftTime, rosterDate },
          { onSuccess: () => { ok++; resolve(); }, onError: () => resolve() }
        );
      });
    }
    setBulkPending(false);
    setSelected(new Set());
    pushToast(`${ok} picker${ok !== 1 ? "s" : ""} assigned to ${shiftName}`, ok > 0 ? "success" : "error");
  }

  function handleRemove(pickerId: string) {
    setPendingId(pickerId);
    remove.mutate(
      { pickerId, shiftName },
      {
        onSuccess: () => { pushToast("Picker removed from shift", "success"); setPendingId(undefined); },
        onError: () => { pushToast("Couldn't remove picker", "error"); setPendingId(undefined); },
      }
    );
  }

  function handleMove(pickerId: string, fromShift: string) {
    setPendingId(pickerId);
    remove.mutate(
      { pickerId, shiftName: fromShift },
      {
        onSuccess: () => {
          assign.mutate(
            { pickerId, shiftName, shiftTime, rosterDate },
            {
              onSuccess: () => { pushToast(`Picker moved to ${shiftName}`, "success"); setPendingId(undefined); },
              onError: (err: any) => { pushToast(err?.message ?? "Couldn't move picker", "error"); setPendingId(undefined); },
            }
          );
        },
        onError: () => { pushToast("Couldn't move picker", "error"); setPendingId(undefined); },
      }
    );
  }

  const dateLabel = rosterDate
    ? new Date(rosterDate + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => { if (!v) { onClose(); setSearch(""); setSelected(new Set()); } }}
      title={`Assign to "${shiftName}"`}
      description={dateLabel ? `Date: ${dateLabel}` : "Select pickers to assign to this shift."}
    >
      <div className={styles.assignDialog}>
        <input
          className={styles.searchInput}
          placeholder="Search by name or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {isLoading ? (
          <div className={styles.assignLoading}>Loading pickers…</div>
        ) : filtered.length === 0 ? (
          <div className={styles.assignEmpty}>No active pickers found.</div>
        ) : (
          <>
            {/* Select-all header — only show if there are assignable pickers */}
            {assignable.length > 0 && (
              <div className={styles.selectAllRow}>
                <label className={styles.selectAllLabel}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className={styles.checkbox}
                  />
                  Select all ({assignable.length} available)
                </label>
              </div>
            )}

            <div className={styles.pickerPickList}>
              {filtered.map((p) => {
                const isAssignable = !p.alreadyAssigned && !p.currentShift;
                return (
                  <div
                    key={p.id}
                    className={styles.pickerPickRow}
                    data-elsewhere={!!p.currentShift}
                    data-selected={isAssignable && selected.has(p.id)}
                    onClick={isAssignable ? () => toggleSelect(p.id) : undefined}
                    style={isAssignable ? { cursor: "pointer" } : undefined}
                  >
                    {isAssignable && (
                      <input
                        type="checkbox"
                        checked={selected.has(p.id)}
                        onChange={() => toggleSelect(p.id)}
                        onClick={(e) => e.stopPropagation()}
                        className={styles.checkbox}
                      />
                    )}
                    <div className={styles.pickerPickInfo}>
                      <div className={styles.pickerPickName}>{p.name}</div>
                      <div className={styles.pickerPickSub}>
                        {p.currentShift
                          ? `In: ${p.currentShift}`
                          : p.phone
                          ? `${p.phone} · ${p.location}`
                          : p.location}
                      </div>
                    </div>
                    {p.alreadyAssigned ? (
                      <Button size="sm" variant="danger" isLoading={remove.isPending && pendingId === p.id} onClick={() => handleRemove(p.id)}>
                        <UserMinus size={12} /> Remove
                      </Button>
                    ) : p.currentShift ? (
                      <Button size="sm" variant="secondary" isLoading={(assign.isPending || remove.isPending) && pendingId === p.id} onClick={() => handleMove(p.id, p.currentShift!)}>
                        Move here
                      </Button>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Bulk assign footer */}
            {selected.size > 0 && (
              <div className={styles.bulkFooter}>
                <span className={styles.bulkCount}>{selected.size} selected</span>
                <Button variant="primary" isLoading={bulkPending} onClick={handleBulkAssign}>
                  <UserPlus size={13} /> Assign {selected.size} picker{selected.size !== 1 ? "s" : ""}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Dialog>
  );
}

// ─── New Roster Entry Dialog (global assign — pick shift then picker) ─────────

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function NewRosterDialog({
  open,
  onClose,
  entries,
  initialDate,
}: {
  open: boolean;
  onClose: () => void;
  entries: RosterEntry[];
  initialDate?: string;
}) {
  const { data: templates } = useShiftTemplates();
  const [selectedShift, setSelectedShift] = useState("");
  const [rosterDate, setRosterDate] = useState(initialDate ?? todayIso());

  const pickerShifts = (templates ?? []).filter((t) => t.appliesTo === "Picker");
  const chosen = pickerShifts.find((t) => t.name === selectedShift);

  // Build a quick lookup: shiftName → assigned count from live roster entries
  const assignedCountByShift: Record<string, number> = {};
  for (const e of entries) {
    assignedCountByShift[e.shift] = Number(e.assigned) || 0;
  }

  const handleClose = useCallback(() => {
    setSelectedShift("");
    onClose();
  }, [onClose]);

  return (
    <>
      <Dialog
        open={open && !selectedShift}
        onOpenChange={(v) => { if (!v) handleClose(); }}
        title="Add to roster — pick a shift"
        description="Choose a date and shift to assign pickers to."
      >
        <div className={styles.dateRow}>
          <label className={styles.dateLabel}>Roster date</label>
          <input
            type="date"
            className={styles.dateInput}
            value={rosterDate}
            min={todayIso()}
            onChange={(e) => setRosterDate(e.target.value)}
          />
        </div>

        <div className={styles.shiftPickList}>
          {pickerShifts.map((t) => {
            const assigned = assignedCountByShift[t.name] ?? 0;
            const target = Number(t.headcountTarget?.replace(/\D/g, "") || 0);
            return (
              <button
                key={t.id}
                type="button"
                className={styles.shiftPickRow}
                onClick={() => setSelectedShift(t.name)}
              >
                <div>
                  <div className={styles.shiftPickName}>{t.name}</div>
                  <div className={styles.shiftPickMeta}>{t.hours} · {t.scope}</div>
                </div>
                <div className={styles.shiftPickCount}>
                  {assigned}{target > 0 ? ` / ${target}` : ""} picker{assigned !== 1 ? "s" : ""}
                </div>
                <Badge label={t.status.label} tone={t.status.tone} />
              </button>
            );
          })}
        </div>
      </Dialog>

      {selectedShift ? (
        <AssignPickerDialog
          open={true}
          shiftName={selectedShift}
          shiftTime={chosen?.hours}
          rosterDate={rosterDate}
          onClose={() => { setSelectedShift(""); onClose(); }}
        />
      ) : null}
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function RosterPage() {
  const [viewDate, setViewDate] = useState(todayIso);
  const { data: result, isLoading, isError, refetch } = useRoster(viewDate);
  const fillGap = useFillGap();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const [unfilledOnly, setUnfilledOnly] = useState(false);
  const [approvingId, setApprovingId] = useState<string | undefined>(undefined);
  const [fillingId, setFillingId] = useState<string | undefined>(undefined);
  const [expandedId, setExpandedId] = useState<string | undefined>(undefined);
  const [assigningShift, setAssigningShift] = useState<{ name: string; time?: string; date?: string } | null>(null);
  const [newRosterOpen, setNewRosterOpen] = useState(false);

  const entries = result?.entries ?? [];
  const kpis = result?.kpis;
  const filtered = useMemo(
    () => unfilledOnly ? entries.filter((e) => e.gap !== "0") : entries,
    [entries, unfilledOnly]
  );

  if (isLoading) return <CardSkeleton />;
  if (isError || !result) return <ErrorState message="Couldn't load the roster." onRetry={() => refetch()} />;

  const canAssign = can("roster", "assign");
  const liveKpis: KpiStat[] = kpis ? buildKpiStats(kpis) : (CONFIG?.kpis ?? []);

  function handleFillGap(entry: RosterEntry) {
    setFillingId(entry.id);
    fillGap.mutate(entry.id, {
      onSuccess: () => { pushToast(`${entry.shift} · gap reduced`, "success"); setFillingId(undefined); },
      onError: () => setFillingId(undefined),
    });
  }

  const dateLabel = viewDate === todayIso()
    ? "Today"
    : new Date(viewDate + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={liveKpis} moduleId="roster" />

      {CONFIG && CONFIG.flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={CONFIG.flow} activeIndex={CONFIG.flowAt} />
        </Card>
      ) : null}

      <div className={styles.tabs}>
        {/* Date filter — primary navigation */}
        <div className={styles.dateFilterWrap}>
          <CalendarDays size={13} className={styles.dateFilterIcon} />
          <input
            type="date"
            className={styles.dateFilterInput}
            value={viewDate}
            onChange={(e) => setViewDate(e.target.value || todayIso())}
          />
        </div>

        {/* Unfilled quick-filter chip */}
        <button
          type="button"
          className={styles.tabChip}
          data-active={unfilledOnly}
          onClick={() => setUnfilledOnly((v) => !v)}
        >
          Unfilled only
          {entries.filter((e) => e.gap !== "0").length > 0 && (
            <span className={styles.tabCount}>{entries.filter((e) => e.gap !== "0").length}</span>
          )}
        </button>

        {canAssign ? (
          <Button size="sm" variant="primary" style={{ marginLeft: "auto" }} onClick={() => setNewRosterOpen(true)}>
            <Plus size={13} /> Add to roster
          </Button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={`No shifts on ${dateLabel}`}
          description={canAssign ? 'Use "Add to roster" to assign pickers to shifts.' : "No picker shifts found for this date."}
        />
      ) : (
        <div className={styles.grid}>
          {filtered.map((entry) => {
            const isExpanded = expandedId === entry.id;
            return (
              <Card
                key={entry.id}
                className={styles.card}
                data-flag={entry.status.tone === "red" ? "red" : entry.status.tone === "amber" ? "amber" : undefined}
              >
                <div className={styles.cardHeader}>
                  <div>
                    <div className={styles.shiftName}>{entry.shift}</div>
                    <div className={styles.metaLine}>{entry.location}</div>
                    {entry.hours ? <div className={styles.hoursLine}>{entry.hours}</div> : null}
                  </div>
                  <Badge label={entry.status.label} tone={entry.status.tone} />
                </div>

                <div className={styles.staffGrid}>
                  {[
                    { label: "Assigned", value: entry.assigned },
                    { label: "Target", value: entry.target },
                    { label: "Confirmed", value: entry.confirmed },
                    { label: "Gap", value: entry.gap, tone: entry.gap !== "0" ? "amber" : undefined },
                  ].map((cell) => (
                    <div key={cell.label} className={styles.staffCell}>
                      <span className={styles.staffValue} data-tone={cell.tone}>{cell.value}</span>
                      <span className={styles.staffLabel}>{cell.label}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.barRow}>
                  <div className={styles.dualBar}>
                    <div className={styles.dualBarAssigned} style={{ width: `${Math.min(100, Math.round((Number(entry.assigned) / Math.max(1, Number(entry.target))) * 100))}%` }} />
                    <div className={styles.dualBarConfirmed} style={{ width: `${Math.min(100, Math.round((Number(entry.confirmed) / Math.max(1, Number(entry.target))) * 100))}%` }} />
                  </div>
                  <span className={styles.gapText}>{entry.gap !== "0" ? `${entry.gap} short` : "Fully staffed"}</span>
                </div>

                {/* Assigned pickers toggle */}
                {entry.pickerNames && entry.pickerNames.length > 0 ? (
                  <div className={styles.pickerSection}>
                    <button type="button" className={styles.pickerToggle} onClick={() => setExpandedId(isExpanded ? undefined : entry.id)}>
                      <Users size={12} />
                      {entry.pickerNames.length} picker{entry.pickerNames.length !== 1 ? "s" : ""} assigned
                      <span className={styles.toggleArrow}>{isExpanded ? "▲" : "▼"}</span>
                    </button>
                    {isExpanded ? (
                      <PickerChipList
                        pickers={entry.pickers ?? entry.pickerNames.map((name, i) => ({ id: String(i), name }))}
                        shiftName={entry.shift}
                        canAssign={canAssign}
                      />
                    ) : null}
                  </div>
                ) : null}

                <div className={styles.cardBottom}>
                  <div className={styles.metaLine}>Starts {entry.starts} · {entry.days ?? "Mon–Sun"}</div>
                  <div className={styles.cardActions}>
                    {canAssign ? (
                      <Button size="sm" variant="primary" onClick={() => setAssigningShift({ name: entry.shift, time: entry.hours, date: viewDate })}>
                        <UserPlus size={12} /> Assign picker
                      </Button>
                    ) : null}
                    {canAssign && entry.gap !== "0" ? (
                      <Button size="sm" isLoading={fillGap.isPending && fillingId === entry.id} onClick={() => handleFillGap(entry)}>
                        Fill gap
                      </Button>
                    ) : null}
                    <Button size="sm" onClick={() => pushToast(`Reminder sent for ${entry.shift}`, "info")}>Remind</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Per-shift assign dialog */}
      {assigningShift ? (
        <AssignPickerDialog
          open={true}
          shiftName={assigningShift.name}
          shiftTime={assigningShift.time}
          rosterDate={assigningShift.date ?? viewDate}
          onClose={() => setAssigningShift(null)}
        />
      ) : null}

      {/* Global "Add to roster" dialog */}
      <NewRosterDialog open={newRosterOpen} onClose={() => setNewRosterOpen(false)} entries={entries} initialDate={viewDate} />
    </div>
  );
}
