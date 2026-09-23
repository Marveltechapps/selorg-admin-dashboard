import { useMemo, useState, useRef } from "react";
import { PlayCircle, Plus, CalendarDays } from "lucide-react";
import {
  useShiftTemplates,
  useCreateShift,
  useActivateShift,
  useUpdateShift,
  useDuplicateShift,
  useDeleteShift,
} from "@/modules/workforce/hooks/useShifts";

const EMPTY_TEMPLATE = { name: "", appliesTo: "Picker" as "Picker" | "Rider", hours: "", days: "Mon–Sun", breakTime: "30 min", headcountTarget: "", scope: "All dark stores" };
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { ShiftTemplate } from "@/types/workforce";
import { DailySlotsPanel } from "../components/DailySlotsPanel";
import styles from "./ShiftsPage.module.css";

const CONFIG = WORKFORCE_CONFIGS.shifts;

/** Tab membership is computed over the canonical template list — "All templates" is the source
 * config's superset, and "Picker shifts"/"Rider shifts"/"Draft & retired" are pure filters over
 * it (see shiftsSeed.ts). */
function matchesTab(template: ShiftTemplate, tab: string): boolean {
  if (tab === "Picker shifts") return template.appliesTo === "Picker";
  if (tab === "Rider shifts") return template.appliesTo === "Rider";
  if (tab === "Draft & retired") return template.status.label === "Draft" || template.status.label === "Retired";
  return true;
}

export function ShiftsPage() {
  const { data: templates, isLoading, isError, refetch } = useShiftTemplates();
  const create = useCreateShift();
  const activate = useActivateShift();
  const update = useUpdateShift();
  const duplicate = useDuplicateShift();
  const remove = useDeleteShift();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState(CONFIG?.tabs[0] ?? "All templates");
  const todayStr = new Date().toISOString().slice(0, 10);
  const [slotDate, setSlotDate] = useState(todayStr);
  const dateRef = useRef<HTMLInputElement>(null);
  const [activatingId, setActivatingId] = useState<string | undefined>(undefined);
  const [creating, setCreating] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ ...EMPTY_TEMPLATE });
  const [editing, setEditing] = useState<ShiftTemplate | undefined>(undefined);
  const [editDraft, setEditDraft] = useState({ hours: "", days: "", breakTime: "", headcountTarget: "" });
  const [deleting, setDeleting] = useState<ShiftTemplate | undefined>(undefined);

  const filtered = useMemo(() => (templates ?? []).filter((t) => matchesTab(t, tab)), [templates, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !templates) return <ErrorState message="Couldn't load shift templates." onRetry={() => refetch()} />;

  const canEdit = can("shifts", "edit");
  const canDelete = can("shifts", "delete");

  function submitCreate() {
    if (!newTemplate.name.trim()) return;
    create.mutate(newTemplate, {
      onSuccess: () => {
        pushToast("Shift template created", "success");
        setCreating(false);
        setNewTemplate({ ...EMPTY_TEMPLATE });
      },
      onError: () => pushToast("Couldn't create template", "error"),
    });
  }

  function handleActivate(id: string) {
    setActivatingId(id);
    activate.mutate(id, {
      onSuccess: () => {
        pushToast("Shift template activated", "success");
        setActivatingId(undefined);
      },
      onError: () => setActivatingId(undefined),
    });
  }

  function openEdit(template: ShiftTemplate) {
    setEditing(template);
    setEditDraft({
      hours: template.hours,
      days: template.days,
      breakTime: template.breakTime,
      headcountTarget: template.headcountTarget,
    });
  }

  function submitEdit() {
    if (!editing) return;
    update.mutate(
      { id: editing.id, patch: editDraft },
      {
        onSuccess: () => {
          pushToast(`${editing.name} updated`, "success");
          setEditing(undefined);
        },
      }
    );
  }

  function handleDuplicate(template: ShiftTemplate) {
    duplicate.mutate(template.id, {
      onSuccess: () => pushToast(`Duplicated as "${template.name} (copy)"`, "success"),
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    remove.mutate(deleting.id, {
      onSuccess: () => {
        pushToast(`${deleting.name} deleted`, "success");
        setDeleting(undefined);
      },
    });
  }

  return (
    <div className={styles.wrap}>
      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="shifts" /> : null}

      {CONFIG && CONFIG.flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={CONFIG.flow} activeIndex={CONFIG.flowAt} />
        </Card>
      ) : null}

      {/* Daily shift slots — what riders actually book */}
      <Card style={{ padding: "16px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <CalendarDays size={15} style={{ color: "var(--brand)" }} />
          <span style={{ fontWeight: 800, fontSize: 13 }}>Publish Daily Slots for Riders</span>
          <input
            ref={dateRef}
            type="date"
            value={slotDate}
            onChange={(e) => setSlotDate(e.target.value)}
            style={{ marginLeft: "auto", padding: "5px 9px", border: "1px solid var(--bd)", borderRadius: 8, background: "var(--card)", color: "inherit", fontFamily: "inherit", fontSize: 12, fontWeight: 700 }}
          />
        </div>
        <DailySlotsPanel date={slotDate} />
      </Card>

      <div className={styles.tabs}>
        {(CONFIG?.tabs ?? []).map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        {canEdit ? (
          <Button size="sm" variant="primary" onClick={() => setCreating(true)} style={{ marginLeft: "auto" }}>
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
                  <span className={styles.fieldValue}>{template.days}</span>
                  <span className={styles.fieldLabel}>Days</span>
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
                {canEdit && template.status.label === "Draft" ? (
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={activate.isPending && activatingId === template.id}
                    onClick={() => handleActivate(template.id)}
                  >
                    <PlayCircle size={13} /> Activate
                  </Button>
                ) : null}
                {canEdit ? (
                  <Button size="sm" onClick={() => openEdit(template)}>
                    Edit
                  </Button>
                ) : null}
                {canEdit ? (
                  <Button
                    size="sm"
                    isLoading={duplicate.isPending}
                    onClick={() => handleDuplicate(template)}
                  >
                    Duplicate
                  </Button>
                ) : null}
                <Button size="sm" onClick={() => pushToast(`Opening ${template.name}`, "info")}>
                  Open
                </Button>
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
          <Button variant="primary" isLoading={create.isPending} onClick={submitCreate}>
            Create template
          </Button>
        }
      >
        <div className={styles.editForm}>
          <div>
            <FieldLabel>Template name</FieldLabel>
            <Input value={newTemplate.name} onChange={(e) => setNewTemplate((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. Morning Early" />
          </div>
          <div>
            <FieldLabel>Applies to</FieldLabel>
            <select
              style={{ display: "block", width: "100%", padding: "8px 10px", border: "1px solid var(--bd)", borderRadius: 8, background: "var(--card)", color: "inherit", fontFamily: "inherit", fontSize: 13, fontWeight: 600 }}
              value={newTemplate.appliesTo}
              onChange={(e) => setNewTemplate((d) => ({ ...d, appliesTo: e.target.value as "Picker" | "Rider" }))}
            >
              <option value="Picker">Picker</option>
              <option value="Rider">Rider</option>
            </select>
          </div>
          <div>
            <FieldLabel>Hours</FieldLabel>
            <Input value={newTemplate.hours} onChange={(e) => setNewTemplate((d) => ({ ...d, hours: e.target.value }))} placeholder="e.g. 06:00 – 14:00" />
          </div>
          <div>
            <FieldLabel>Days</FieldLabel>
            <Input value={newTemplate.days} onChange={(e) => setNewTemplate((d) => ({ ...d, days: e.target.value }))} placeholder="e.g. Mon–Sun" />
          </div>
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
            <Input value={newTemplate.scope} onChange={(e) => setNewTemplate((d) => ({ ...d, scope: e.target.value }))} placeholder="e.g. All dark stores" />
          </div>
        </div>
      </Dialog>

      <Dialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(undefined)}
        title={editing ? `Edit ${editing.name}` : ""}
        footer={
          <Button variant="primary" isLoading={update.isPending} onClick={submitEdit}>
            Save changes
          </Button>
        }
      >
        <div className={styles.editForm}>
          <div>
            <FieldLabel>Hours</FieldLabel>
            <Input value={editDraft.hours} onChange={(e) => setEditDraft((d) => ({ ...d, hours: e.target.value }))} />
          </div>
          <div>
            <FieldLabel>Days</FieldLabel>
            <Input value={editDraft.days} onChange={(e) => setEditDraft((d) => ({ ...d, days: e.target.value }))} />
          </div>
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
        </div>
      </Dialog>

      <Dialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={`Delete ${deleting?.name ?? "this template"}?`}
        description="This cannot be undone."
        footer={
          <Button variant="danger" isLoading={remove.isPending} onClick={confirmDelete}>
            Delete template
          </Button>
        }
      >
        <p className={styles.deleteNote}>
          Rosters already using this template keep the pattern they ran on; only future scheduling is affected.
        </p>
      </Dialog>
    </div>
  );
}
