import { useMemo, useState } from "react";
import { Users, UserPlus, Plus, CalendarDays, BellRing } from "lucide-react";
import {
  useRoster,
  useAssignToShift,
  useRemoveFromShift,
  useAvailablePickers,
  useSwapShift,
  useRemindShift,
} from "@/modules/workforce/hooks/useRoster";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { RosterEntry, RosterKpis } from "@/types/workforce";
import type { AvailablePicker } from "@/services/workforce/rosterService";
import type { KpiStat } from "@/types/common";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import styles from "./RosterPage.module.css";

const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const slotId = (e: RosterEntry) => e.shiftId ?? e.id;

function buildKpiStats(kpis: RosterKpis): KpiStat[] {
  return [
    { label: "Rostered", value: String(kpis.rosteredToday) },
    { label: "Started", value: String(kpis.confirmed) },
    { label: "Unfilled", value: String(kpis.unfilled), color: kpis.unfilled > 0 ? "var(--amber-tx)" : undefined },
    { label: "No-shows", value: String(kpis.noShows), color: kpis.noShows > 0 ? "var(--red-tx)" : undefined },
    { label: "Slots", value: String(kpis.slots) },
    { label: "Fill rate", value: `${kpis.fillRate}%` },
  ];
}

// ─── Assign / move dialog for one slot ────────────────────────────────────────

function AssignPickerDialog({ entry, onClose }: { entry: RosterEntry; onClose: () => void }) {
  const id = slotId(entry);
  const { data: pickers, isLoading, isError, refetch } = useAvailablePickers(id, true);
  const assign = useAssignToShift();
  const swap = useSwapShift();
  const pushToast = useUiStore((s) => s.pushToast);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkPending, setBulkPending] = useState(false);
  const [moving, setMoving] = useState<AvailablePicker | null>(null);

  const remaining = Math.max(0, Number(entry.target) - Number(entry.assigned));
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (pickers ?? []).filter((p) => !q || p.name.toLowerCase().includes(q) || (p.phone ?? "").includes(q));
  }, [pickers, search]);
  const assignable = filtered.filter((p) => !p.alreadyAssigned && !p.currentShift && !p.busy);

  function toggle(pid: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(pid)) next.delete(pid);
      else if (next.size < remaining) next.add(pid);
      else pushToast(`Only ${remaining} open spot${remaining === 1 ? "" : "s"} left on this shift`, "info");
      return next;
    });
  }

  async function handleBulkAssign() {
    const ids = [...selected];
    if (!ids.length) return;
    setBulkPending(true);
    const failures: string[] = [];
    let ok = 0;
    for (const pickerId of ids) {
      try {
        await assign.mutateAsync({ shiftId: id, pickerId });
        ok += 1;
      } catch (err) {
        const name = pickers?.find((p) => p.id === pickerId)?.name ?? "picker";
        failures.push(`${name}: ${errorText(err)}`);
      }
    }
    setBulkPending(false);
    setSelected(new Set());
    if (ok > 0) pushToast(`${ok} picker${ok === 1 ? "" : "s"} assigned to ${entry.shift} and notified`, "success");
    if (failures.length) pushToast(`Couldn't assign ${failures.join("; ")}`, "error");
    if (ok > 0 && failures.length === 0) onClose();
  }

  function confirmMove() {
    if (!moving?.currentShiftId) return;
    const picker = moving;
    swap.mutate(
      { pickerId: picker.id, fromShiftId: picker.currentShiftId!, toShiftId: id },
      {
        onSuccess: () => {
          pushToast(`${picker.name} moved to ${entry.shift} and notified`, "success");
          setMoving(null);
        },
        onError: (err) => pushToast(`Couldn't move ${picker.name}: ${errorText(err)}`, "error"),
      },
    );
  }

  return (
    <>
      <Dialog
        open={!moving}
        onOpenChange={(v) => { if (!v) onClose(); }}
        title={`Assign to ${entry.shift}`}
        description={`${entry.location} · ${entry.hours ?? entry.starts} · ${remaining} of ${entry.target} spots open`}
      >
        <div className={styles.assignDialog}>
          <input className={styles.searchInput} placeholder="Search by name or phone…" value={search} onChange={(e) => setSearch(e.target.value)} />

          {isLoading ? (
            <div className={styles.assignLoading}>Loading pickers…</div>
          ) : isError ? (
            <ErrorState message="Couldn't load pickers for this store." onRetry={() => refetch()} />
          ) : filtered.length === 0 ? (
            <div className={styles.assignEmpty}>No active pickers work at {entry.location}.</div>
          ) : (
            <>
              <div className={styles.pickerPickList}>
                {filtered.map((p) => {
                  const isAssignable = !p.alreadyAssigned && !p.currentShift && !p.busy;
                  return (
                    <div
                      key={p.id}
                      className={styles.pickerPickRow}
                      data-elsewhere={!!p.currentShift}
                      data-selected={isAssignable && selected.has(p.id)}
                      onClick={isAssignable && remaining > 0 ? () => toggle(p.id) : undefined}
                      style={isAssignable && remaining > 0 ? { cursor: "pointer" } : undefined}
                    >
                      {isAssignable && remaining > 0 ? (
                        <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} onClick={(e) => e.stopPropagation()} className={styles.checkbox} aria-label={`Select ${p.name}`} />
                      ) : null}
                      <div className={styles.pickerPickInfo}>
                        <div className={styles.pickerPickName}>{p.name}</div>
                        <div className={styles.pickerPickSub}>
                          {p.alreadyAssigned ? "Already on this shift" : p.busy ? "Working another shift now" : p.currentShift ? `Booked: ${p.currentShift}` : p.phone ? `${p.phone} · ${p.location}` : p.location}
                        </div>
                      </div>
                      {p.currentShift && !p.alreadyAssigned && !p.busy ? (
                        <Button size="sm" variant="secondary" disabled={remaining === 0} onClick={() => setMoving(p)}>
                          Move here
                        </Button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              {remaining === 0 ? <div className={styles.assignEmpty}>This shift is full. Remove someone first, or raise the template headcount.</div> : null}
              {selected.size > 0 ? (
                <div className={styles.bulkFooter}>
                  <span className={styles.bulkCount}>{selected.size} selected</span>
                  <Button variant="primary" isLoading={bulkPending} onClick={handleBulkAssign}>
                    <UserPlus size={13} /> Assign {selected.size} picker{selected.size !== 1 ? "s" : ""}
                  </Button>
                </div>
              ) : assignable.length === 0 && remaining > 0 ? (
                <div className={styles.assignEmpty}>Everyone at this store is already booked for this day.</div>
              ) : null}
            </>
          )}
        </div>
      </Dialog>

      <ConfirmDialog
        open={!!moving}
        onOpenChange={(o) => { if (!o) setMoving(null); }}
        title={`Move ${moving?.name ?? "picker"}?`}
        description={`From ${moving?.currentShift ?? "their current shift"} to ${entry.shift} (${entry.hours ?? entry.starts}). Their old booking is released and they are notified.`}
        confirmLabel="Move picker"
        isLoading={swap.isPending}
        onConfirm={confirmMove}
      />
    </>
  );
}

// ─── Slot picker for "Add to roster" ──────────────────────────────────────────

function PickSlotDialog({ entries, onPick, onClose }: { entries: RosterEntry[]; onPick: (e: RosterEntry) => void; onClose: () => void }) {
  const open = entries.filter((e) => e.editable !== false);
  return (
    <Dialog open onOpenChange={(v) => { if (!v) onClose(); }} title="Add to roster — pick a shift" description="Shifts published for this date. Pick one to assign pickers.">
      {open.length === 0 ? (
        <div className={styles.assignEmpty}>No open shifts on this date. Activate a shift template to publish slots.</div>
      ) : (
        <div className={styles.shiftPickList}>
          {open.map((e) => (
            <button key={e.id} type="button" className={styles.shiftPickRow} onClick={() => onPick(e)}>
              <div>
                <div className={styles.shiftPickName}>{e.shift}</div>
                <div className={styles.shiftPickMeta}>{e.hours ?? e.starts} · {e.location}</div>
              </div>
              <div className={styles.shiftPickCount}>{e.assigned} / {e.target} pickers</div>
              <Badge label={e.status.label} tone={e.status.tone} />
            </button>
          ))}
        </div>
      )}
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function RosterPage() {
  const [viewDate, setViewDate] = useState(todayIso);
  const { data: result, isLoading, isError, refetch, dataUpdatedAt } = useRoster(viewDate);
  const connected = useOpsConnection();
  const remove = useRemoveFromShift();
  const remind = useRemindShift();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const [unfilledOnly, setUnfilledOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | undefined>(undefined);
  const [assigning, setAssigning] = useState<RosterEntry | null>(null);
  const [pickingSlot, setPickingSlot] = useState(false);
  const [removing, setRemoving] = useState<{ entry: RosterEntry; picker: { id: string; name: string } } | null>(null);
  const [removeReason, setRemoveReason] = useState("");
  const [remindingId, setRemindingId] = useState<string | undefined>(undefined);

  const entries = useMemo(() => result?.entries ?? [], [result]);
  const filtered = useMemo(() => (unfilledOnly ? entries.filter((e) => e.gap !== "0") : entries), [entries, unfilledOnly]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !result) return <ErrorState message="Couldn't load the roster." onRetry={() => refetch()} />;

  const canAssign = can("roster", "assign");
  const liveKpis = buildKpiStats(result.kpis);
  const unfilledCount = entries.filter((e) => e.gap !== "0").length;

  function confirmRemove() {
    if (!removing) return;
    const { entry, picker } = removing;
    remove.mutate(
      { shiftId: slotId(entry), pickerId: picker.id, reason: removeReason.trim() || undefined },
      {
        onSuccess: () => {
          pushToast(`${picker.name} removed from ${entry.shift} and notified`, "success");
          setRemoving(null);
          setRemoveReason("");
        },
        onError: (err) => pushToast(`Couldn't remove ${picker.name}: ${errorText(err)}`, "error"),
      },
    );
  }

  function handleRemind(entry: RosterEntry) {
    setRemindingId(entry.id);
    remind.mutate(slotId(entry), {
      onSuccess: (n) => pushToast(`Reminder sent to ${n} picker${n === 1 ? "" : "s"} on ${entry.shift}`, "success"),
      onError: (err) => pushToast(`Couldn't send reminder: ${errorText(err)}`, "error"),
      onSettled: () => setRemindingId(undefined),
    });
  }

  const dateLabel = viewDate === todayIso()
    ? "today"
    : new Date(viewDate + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={liveKpis} moduleId="roster" />
      <LiveBar
        connected={connected}
        updatedAt={dataUpdatedAt}
        hint={connected ? "Updates as soon as a picker books, is assigned, swaps or drops a shift." : "Socket reconnecting — refreshing on a short timer."}
      />

      <div className={styles.tabs}>
        <div className={styles.dateFilterWrap}>
          <CalendarDays size={13} className={styles.dateFilterIcon} />
          <input type="date" className={styles.dateFilterInput} value={viewDate} aria-label="Roster date" onChange={(e) => setViewDate(e.target.value || todayIso())} />
        </div>

        <button type="button" className={styles.tabChip} data-active={unfilledOnly} onClick={() => setUnfilledOnly((v) => !v)}>
          Unfilled only
          {unfilledCount > 0 ? <span className={styles.tabCount}>{unfilledCount}</span> : null}
        </button>

        {canAssign ? (
          <Button size="sm" variant="primary" style={{ marginLeft: "auto" }} onClick={() => setPickingSlot(true)}>
            <Plus size={13} /> Add to roster
          </Button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={`No shifts ${dateLabel === "today" ? "today" : `on ${dateLabel}`}`}
          description="Shifts appear here once an active shift template publishes slots for this date."
        />
      ) : (
        <div className={styles.grid}>
          {filtered.map((entry) => {
            const isExpanded = expandedId === entry.id;
            const editable = entry.editable !== false;
            const waiting = (entry.pickers ?? []).filter((p) => (p.status ?? "ASSIGNED") === "ASSIGNED").length;
            return (
              <Card key={entry.id} className={styles.card} data-flag={entry.status.tone === "red" ? "red" : entry.status.tone === "amber" ? "amber" : undefined}>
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
                    { label: "Started", value: entry.confirmed },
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

                {entry.pickers && entry.pickers.length > 0 ? (
                  <div className={styles.pickerSection}>
                    <button type="button" className={styles.pickerToggle} onClick={() => setExpandedId(isExpanded ? undefined : entry.id)}>
                      <Users size={12} />
                      {entry.pickers.length} picker{entry.pickers.length !== 1 ? "s" : ""} assigned
                      <span className={styles.toggleArrow}>{isExpanded ? "▲" : "▼"}</span>
                    </button>
                    {isExpanded ? (
                      <div className={styles.pickerList}>
                        {entry.pickers.map((p) => {
                          const started = p.status && p.status !== "ASSIGNED";
                          return (
                            <div key={p.id} className={styles.pickerChip}>
                              <span>{p.name}{started ? ` · ${p.status === "STARTED" ? "working" : "done"}` : ""}</span>
                              {canAssign && editable && !started ? (
                                <button type="button" className={styles.pickerChipRemove} onClick={() => setRemoving({ entry, picker: p })} title={`Remove ${p.name} from ${entry.shift}`} aria-label={`Remove ${p.name}`}>
                                  ×
                                </button>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className={styles.cardBottom}>
                  <div className={styles.metaLine}>Starts {entry.starts}</div>
                  {editable ? (
                    <div className={styles.cardActions}>
                      {canAssign ? (
                        <Button size="sm" variant="primary" onClick={() => setAssigning(entry)}>
                          <UserPlus size={12} /> Assign picker
                        </Button>
                      ) : null}
                      {canAssign && waiting > 0 ? (
                        <Button size="sm" isLoading={remind.isPending && remindingId === entry.id} onClick={() => handleRemind(entry)}>
                          <BellRing size={12} /> Remind
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {pickingSlot ? (
        <PickSlotDialog
          entries={entries}
          onClose={() => setPickingSlot(false)}
          onPick={(e) => { setPickingSlot(false); setAssigning(e); }}
        />
      ) : null}

      {assigning ? <AssignPickerDialog entry={entries.find((e) => e.id === assigning.id) ?? assigning} onClose={() => setAssigning(null)} /> : null}

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => { if (!o) { setRemoving(null); setRemoveReason(""); } }}
        title={`Remove ${removing?.picker.name ?? "picker"} from ${removing?.entry.shift ?? "this shift"}?`}
        description="Their booking is cancelled, the slot reopens and the picker is notified in the app."
        confirmLabel="Remove from shift"
        tone="danger"
        isLoading={remove.isPending}
        onConfirm={confirmRemove}
      >
        <textarea
          className={styles.searchInput}
          rows={2}
          maxLength={200}
          value={removeReason}
          placeholder="Reason shown to the picker (optional)"
          aria-label="Reason for removal"
          onChange={(e) => setRemoveReason(e.target.value)}
        />
      </ConfirmDialog>
    </div>
  );
}
