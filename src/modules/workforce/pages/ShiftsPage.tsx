import { useMemo, useState } from "react";
import { PlayCircle, Plus, X } from "lucide-react";
import {
  useShiftTemplates,
  useCreateShift,
  useActivateShift,
  useUpdateShift,
  useDuplicateShift,
  useDeleteShift,
  useShiftTemplateImpact,
} from "@/modules/workforce/hooks/useShifts";
import { shiftTemplateProblem } from "@/modules/workforce/shiftTemplateValidation";

import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { ShiftTemplate } from "@/types/workforce";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import styles from "./ShiftsPage.module.css";

const EMPTY_TEMPLATE = {
  name: "",
  appliesTo: "Picker" as const,
  hours: "",
  days: "Mon–Sun",
  dates: [] as string[],
  breakTime: "30 min",
  headcountTarget: "",
  scope: "All dark stores",
};
const TABS = ["All templates", "Active", "Draft & retired"];
const MAX_DATES = 90;
const SELECTED_DATES = "Selected dates";

const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

function FormProblem({ message }: { message: string | null }) {
  return message ? <p role="alert" style={{ color: "var(--red-tx)", fontSize: 12, margin: 0 }}>{message}</p> : null;
}

/** Local `YYYY-MM-DD` for a date, matching `<input type="date">` values. */
function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function parseKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1);
}

function formatKey(key: string): string {
  return parseKey(key).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

/** Every date key from `from` to `to` inclusive. */
function keysInRange(from: string, to: string): string[] {
  const keys: string[] = [];
  const end = parseKey(to);
  for (let d = parseKey(from); d <= end && keys.length <= MAX_DATES; d.setDate(d.getDate() + 1)) keys.push(dateKey(d));
  return keys;
}

function datesSummary(dates: string[]): string {
  const first = dates[0];
  const last = dates[dates.length - 1];
  if (!first || !last) return "";
  if (dates.length === 1) return formatKey(first);
  return `${formatKey(first)} – ${formatKey(last)} (${dates.length} days)`;
}

function ShiftDatesField({
  days,
  dates,
  onChange,
}: {
  days: string;
  dates: string[];
  onChange: (next: { days: string; dates: string[] }) => void;
}) {
  const [mode, setMode] = useState<"weekly" | "dates">(dates.length > 0 || days === SELECTED_DATES ? "dates" : "weekly");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const today = dateKey(new Date());

  function addRange() {
    if (!from) return;
    const added = to && to >= from ? keysInRange(from, to) : [from];
    const next = [...new Set([...dates, ...added])].filter((k) => k >= today).sort().slice(0, MAX_DATES);
    onChange({ days, dates: next });
    setFrom("");
    setTo("");
  }

  function switchMode(next: "weekly" | "dates") {
    setMode(next);
    onChange(next === "weekly" ? { days: "Mon–Sun", dates: [] } : { days: SELECTED_DATES, dates });
  }

  return (
    <div>
      <FieldLabel>Active on</FieldLabel>
      <div className={styles.modeRow}>
        <button type="button" className={styles.tabChip} data-active={mode === "weekly"} onClick={() => switchMode("weekly")}>
          Repeats weekly
        </button>
        <button type="button" className={styles.tabChip} data-active={mode === "dates"} onClick={() => switchMode("dates")}>
          Specific dates
        </button>
      </div>

      {mode === "weekly" ? (
        <Input value={days} onChange={(e) => onChange({ days: e.target.value, dates: [] })} placeholder="e.g. Mon–Sun, Mon–Fri, Sat, Sun" />
      ) : (
        <>
          <div className={styles.rangeRow}>
            <Input type="date" min={today} value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
            <Input type="date" min={from || today} value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date (optional)" />
            <Button size="sm" onClick={addRange} disabled={!from}>
              Add
            </Button>
          </div>
          <p className={styles.hint}>Pick one day, or a From and To date to add every day in between.</p>
          {dates.length > 0 ? (
            <div className={styles.dateChips}>
              {dates.map((k) => (
                <span key={k} className={styles.dateChip}>
                  {formatKey(k)}
                  <button
                    type="button"
                    aria-label={`Remove ${formatKey(k)}`}
                    onClick={() => onChange({ days, dates: dates.filter((d) => d !== k) })}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
              <button type="button" className={styles.clearDates} onClick={() => onChange({ days, dates: [] })}>
                Clear all
              </button>
            </div>
          ) : (
            <p className={styles.hint}>No dates selected yet.</p>
          )}
        </>
      )}
    </div>
  );
}

function matchesTab(template: ShiftTemplate, tab: string): boolean {
  if (template.appliesTo !== "Picker") return false;
  if (tab === "Active") return template.status.label === "Active";
  if (tab === "Draft & retired") return template.status.label === "Draft" || template.status.label === "Retired";
  return true;
}

export function ShiftsPage() {
  const { data: templates, isLoading, isError, refetch, dataUpdatedAt } = useShiftTemplates();
  const connected = useOpsConnection();
  const create = useCreateShift();
  const activate = useActivateShift();
  const update = useUpdateShift();
  const duplicate = useDuplicateShift();
  const remove = useDeleteShift();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState<string>(TABS[0] ?? "");
  const [activatingId, setActivatingId] = useState<string | undefined>(undefined);
  const [creating, setCreating] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ ...EMPTY_TEMPLATE });
  const [editing, setEditing] = useState<ShiftTemplate | undefined>(undefined);
  const [editDraft, setEditDraft] = useState({ name: "", hours: "", days: "", dates: [] as string[], breakTime: "", headcountTarget: "", scope: "" });
  const [deleting, setDeleting] = useState<ShiftTemplate | undefined>(undefined);
  const [showProblems, setShowProblems] = useState(false);
  const impact = useShiftTemplateImpact(deleting?.id);

  const filtered = useMemo(() => (templates ?? []).filter((t) => matchesTab(t, tab)), [templates, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !templates) return <ErrorState message="Couldn't load shift templates." onRetry={() => refetch()} />;

  const canCreate = can("shifts", "create");
  const canEdit = can("shifts", "edit");
  const canDelete = can("shifts", "delete");
  const canPublish = can("shifts", "publish");
  const createProblem = shiftTemplateProblem(newTemplate, SELECTED_DATES);
  const editProblem = shiftTemplateProblem(editDraft, SELECTED_DATES);

  function openCreate() {
    setNewTemplate({ ...EMPTY_TEMPLATE });
    setShowProblems(false);
    setCreating(true);
  }

  function submitCreate() {
    if (createProblem) {
      setShowProblems(true);
      return;
    }
    create.mutate(newTemplate, {
      onSuccess: (created) => {
        pushToast(`${newTemplate.name.trim()} created as ${created?.status?.label ?? "Draft"}`, "success");
        setCreating(false);
        setNewTemplate({ ...EMPTY_TEMPLATE });
        setTab(TABS[0] ?? "");
      },
      onError: (err) => pushToast(`Couldn't create template: ${errorText(err)}`, "error"),
    });
  }

  function handleActivate(template: ShiftTemplate) {
    setActivatingId(template.id);
    activate.mutate(template.id, {
      onSuccess: () => {
        pushToast(`${template.name} is active — slots published to the picker app`, "success");
        setActivatingId(undefined);
      },
      onError: (err) => {
        pushToast(`Couldn't activate ${template.name}: ${errorText(err)}`, "error");
        setActivatingId(undefined);
      },
    });
  }

  function openEdit(template: ShiftTemplate) {
    setEditing(template);
    setShowProblems(false);
    setEditDraft({
      name: template.name,
      hours: template.hours,
      days: template.days,
      dates: template.dates ?? [],
      breakTime: template.breakTime,
      headcountTarget: template.headcountTarget,
      scope: template.scope,
    });
  }

  function submitEdit() {
    if (!editing) return;
    if (editProblem) {
      setShowProblems(true);
      return;
    }
    const patch = Object.fromEntries(
      (Object.keys(editDraft) as Array<keyof typeof editDraft>)
        .filter((k) => JSON.stringify(editDraft[k]) !== JSON.stringify(editing[k] ?? (k === "dates" ? [] : "")))
        .map((k) => [k, typeof editDraft[k] === "string" ? (editDraft[k] as string).trim() : editDraft[k]]),
    );
    if (Object.keys(patch).length === 0) {
      pushToast("No changes to save", "info");
      setEditing(undefined);
      return;
    }
    update.mutate(
      { id: editing.id, patch },
      {
        onSuccess: (saved) => {
          pushToast(`${saved?.name ?? editing.name} updated`, "success");
          setEditing(undefined);
        },
        onError: (err) => pushToast(`Couldn't save changes: ${errorText(err)}`, "error"),
      }
    );
  }

  function handleDuplicate(template: ShiftTemplate) {
    duplicate.mutate(template.id, {
      onSuccess: (copy) => pushToast(`Duplicated as "${copy?.name ?? `${template.name} (copy)`}" (Draft)`, "success"),
      onError: (err) => pushToast(`Couldn't duplicate ${template.name}: ${errorText(err)}`, "error"),
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    const name = deleting.name;
    remove.mutate(deleting.id, {
      onSuccess: () => {
        const booked = impact.data?.bookedPickers ?? 0;
        pushToast(booked > 0 ? `${name} deleted — ${booked} picker booking${booked === 1 ? "" : "s"} cancelled and notified` : `${name} deleted`, "success");
        setDeleting(undefined);
      },
      onError: (err) => pushToast(`Couldn't delete ${name}: ${errorText(err)}`, "error"),
    });
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId="shifts"
        kpis={[
          { value: String(templates.length), label: "Templates" },
          { value: String(templates.filter((t) => t.status.label === "Active").length), label: "Active" },
          { value: String(filtered.length), label: "In this view" },
        ]}
      />
      <LiveBar
        connected={connected}
        updatedAt={dataUpdatedAt}
        hint={connected ? "Updates as soon as a template is created, edited, activated or retired." : "Socket reconnecting — refreshing on a short timer."}
      />

      <Card className={styles.flowCard}>
        <p className={styles.note}>
          Shift templates are for pickers. Riders do not have a shift — they can come online and work anytime.
        </p>
      </Card>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        {canCreate ? (
          <Button size="sm" variant="primary" onClick={openCreate} style={{ marginLeft: "auto" }}>
            <Plus size={13} /> New template
          </Button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No templates in "${tab}"`} />
      ) : (
        <div className={styles.grid}>
          {filtered.map((template) => (
            <Card key={template.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <div className={styles.name}>{template.name}</div>
                  <div className={styles.appliesTo}>{template.appliesTo} shift</div>
                </div>
                <Badge label={template.status.label} tone={template.status.tone} />
              </div>

              <div className={styles.fieldsGrid}>
                <div className={styles.field}>
                  <span className={styles.fieldValue}>{template.hours}</span>
                  <span className={styles.fieldLabel}>Hours</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldValue}>
                    {template.dates?.length ? datesSummary(template.dates) : template.days}
                  </span>
                  <span className={styles.fieldLabel}>{template.dates?.length ? "Dates" : "Days"}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldValue}>{template.breakTime}</span>
                  <span className={styles.fieldLabel}>Break</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldValue}>{template.headcountTarget}</span>
                  <span className={styles.fieldLabel}>Headcount target</span>
                </div>
              </div>

              <div className={styles.scopeLine}>Scope: {template.scope}</div>

              <div className={styles.actionsRow}>
                {canPublish && template.status.label !== "Active" ? (
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={activate.isPending && activatingId === template.id}
                    disabled={activate.isPending}
                    onClick={() => handleActivate(template)}
                  >
                    <PlayCircle size={13} /> Activate
                  </Button>
                ) : null}
                {canEdit ? (
                  <Button size="sm" onClick={() => openEdit(template)}>
                    Edit
                  </Button>
                ) : null}
                {canCreate ? (
                  <Button
                    size="sm"
                    disabled={duplicate.isPending}
                    onClick={() => handleDuplicate(template)}
                  >
                    Duplicate
                  </Button>
                ) : null}
                {canDelete ? (
                  <Button size="sm" variant="danger" onClick={() => setDeleting(template)}>
                    Delete
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={creating}
        onOpenChange={(v) => { if (!v) setCreating(false); }}
        title="New shift template"
        footer={
          <Button variant="primary" isLoading={create.isPending} disabled={create.isPending || (showProblems && !!createProblem)} onClick={submitCreate}>
            Create template
          </Button>
        }
      >
        <div className={styles.editForm}>
          <div>
            <FieldLabel>Template name</FieldLabel>
            <Input value={newTemplate.name} maxLength={60} onChange={(e) => setNewTemplate((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. Morning Early" />
          </div>
          <div>
            <FieldLabel>Hours</FieldLabel>
            <Input value={newTemplate.hours} onChange={(e) => setNewTemplate((d) => ({ ...d, hours: e.target.value }))} placeholder="e.g. 06:00 – 14:00" />
          </div>
          <ShiftDatesField
            key={creating ? "create-open" : "create-closed"}
            days={newTemplate.days}
            dates={newTemplate.dates}
            onChange={(next) => setNewTemplate((d) => ({ ...d, ...next }))}
          />
          <div>
            <FieldLabel>Break</FieldLabel>
            <Input value={newTemplate.breakTime} onChange={(e) => setNewTemplate((d) => ({ ...d, breakTime: e.target.value }))} placeholder="e.g. 30 min" />
          </div>
          <div>
            <FieldLabel>Headcount target</FieldLabel>
            <Input value={newTemplate.headcountTarget} onChange={(e) => setNewTemplate((d) => ({ ...d, headcountTarget: e.target.value }))} placeholder="e.g. 8 per store" />
          </div>
          <div>
            <FieldLabel>Scope</FieldLabel>
            <Input value={newTemplate.scope} maxLength={200} onChange={(e) => setNewTemplate((d) => ({ ...d, scope: e.target.value }))} placeholder="All dark stores, or hub codes like DS-Adyar-01, DS-09" />
          </div>
          <p className={styles.hint}>New templates start as Draft. Activate one to publish its slots to the picker app.</p>
          <FormProblem message={showProblems ? createProblem : null} />
        </div>
      </Dialog>

      <Dialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(undefined)}
        title={editing ? `Edit ${editing.name}` : ""}
        footer={
          <Button variant="primary" isLoading={update.isPending} disabled={update.isPending || (showProblems && !!editProblem)} onClick={submitEdit}>
            Save changes
          </Button>
        }
      >
        <div className={styles.editForm}>
          <div>
            <FieldLabel>Template name</FieldLabel>
            <Input value={editDraft.name} maxLength={60} onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))} />
          </div>
          <div>
            <FieldLabel>Hours</FieldLabel>
            <Input value={editDraft.hours} onChange={(e) => setEditDraft((d) => ({ ...d, hours: e.target.value }))} />
          </div>
          <ShiftDatesField
            key={editing?.id ?? "edit-closed"}
            days={editDraft.days}
            dates={editDraft.dates}
            onChange={(next) => setEditDraft((d) => ({ ...d, ...next }))}
          />
          <div>
            <FieldLabel>Break</FieldLabel>
            <Input
              value={editDraft.breakTime}
              onChange={(e) => setEditDraft((d) => ({ ...d, breakTime: e.target.value }))}
            />
          </div>
          <div>
            <FieldLabel>Headcount target</FieldLabel>
            <Input
              value={editDraft.headcountTarget}
              onChange={(e) => setEditDraft((d) => ({ ...d, headcountTarget: e.target.value }))}
            />
          </div>
          <div>
            <FieldLabel>Scope</FieldLabel>
            <Input value={editDraft.scope} maxLength={200} onChange={(e) => setEditDraft((d) => ({ ...d, scope: e.target.value }))} />
          </div>
          {editing?.status.label === "Active" ? (
            <p className={styles.hint}>Saving updates unbooked upcoming slots in the picker app. Slots pickers have already booked keep their current times.</p>
          ) : null}
          <FormProblem message={showProblems ? editProblem : null} />
        </div>
      </Dialog>

      <Dialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={`Delete ${deleting?.name ?? "this template"}?`}
        description="This cannot be undone."
        footer={
          <Button variant="danger" isLoading={remove.isPending} disabled={remove.isPending || impact.isLoading} onClick={confirmDelete}>
            Delete template
          </Button>
        }
      >
        <p className={styles.deleteNote}>
          {impact.isLoading
            ? "Checking upcoming shifts…"
            : impact.data
              ? `${impact.data.upcomingSlots} upcoming slot${impact.data.upcomingSlots === 1 ? "" : "s"} will be removed from the picker app` +
                (impact.data.bookedPickers > 0 ? ` and ${impact.data.bookedPickers} picker booking${impact.data.bookedPickers === 1 ? "" : "s"} cancelled (pickers are notified)` : "") +
                "."
              : "Its upcoming shifts are removed from the picker app and bookings that have not started are cancelled."}{" "}
          {impact.data?.inProgress ? `${impact.data.inProgress} shift${impact.data.inProgress === 1 ? " is" : "s are"} being worked now and will run until ${impact.data.inProgress === 1 ? "it ends" : "they end"}.` : "A shift a picker is already working runs until it ends."}
        </p>
      </Dialog>
    </div>
  );
}
