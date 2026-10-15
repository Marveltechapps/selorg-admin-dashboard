import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus, CheckCheck } from "lucide-react";
import {
  useExceptions,
  useExceptionOwners,
  useAcknowledgeException,
  useAssignException,
  useResolveException,
  useEscalateException,
} from "@/modules/monitoring/hooks/useExceptions";
import { SYSTEM_CONFIGS } from "@/services/workspace/data/system";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { usePermission } from "@/hooks/usePermission";
import { useSessionStore } from "@/store/sessionStore";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import { useUiStore } from "@/store/uiStore";
import {
  ESCALATION_TARGETS,
  EXCEPTION_RESOLUTIONS,
  type EscalationTarget,
  type ExceptionCase,
  type ExceptionResolution,
} from "@/types/monitoring";
import type { WorkspaceRow } from "@/types/common";
import styles from "./ExceptionsTriagePage.module.css";

const CONFIG = SYSTEM_CONFIGS.exceptions;
const BASE_TABS = CONFIG?.tabs ?? [];
const TABS = [...BASE_TABS.filter((t) => t !== "Resolved"), "Escalated", "Resolved"];

type Severity = "Critical" | "High" | "Medium";
const SEVERITY_ORDER: Severity[] = ["Critical", "High", "Medium"];
const SEVERITY_COLOR: Record<Severity, { accent: string; bg: string }> = {
  Critical: { accent: "var(--red-tx)", bg: "var(--red-bg)" },
  High: { accent: "var(--amber-tx)", bg: "var(--amber-bg)" },
  Medium: { accent: "var(--blue-tx)", bg: "var(--blue-bg)" },
};

/** Mirrors the design's list-view `sev()` classifier (dc.html:8065) — severity is read off the
 * exception's own id/status text, not its type column. */
function listSeverityOf(e: ExceptionCase): Severity {
  if (e.escalated) return "Critical";
  const text = `${e.id} ${e.status.label} ${e.type}`;
  if (/breach|failed|payment|stuck/i.test(text)) return "Critical";
  if (/missing|delay|wrong/i.test(text)) return "High";
  return "Medium";
}

/** The detail view uses a slightly different word list (dc.html:6981) — a separate classifier in
 * the source, kept separate here rather than merged into one "close enough" function. */
function detailSeverityOf(e: ExceptionCase): Severity {
  if (e.escalated) return "Critical";
  const text = `${e.id}${e.status.label}${e.type}`;
  if (/breach|failed|critical|offline|wrong|unknown/i.test(text)) return "Critical";
  if (/missing|delay|duplicate|short|mismatch/i.test(text)) return "High";
  return "Medium";
}

const RESOLUTION_LADDER = ["Detected", "Acknowledged", "Owner assigned", "Escalated", "Resolved"];

function ladderStage(e: ExceptionCase): number {
  if (e.category === "Resolved") return 4;
  if (e.escalated) return 3;
  if (e.ownerId) return 2;
  if (e.acknowledgedAt) return 1;
  return 0;
}

const isOpen = (e: ExceptionCase) => e.category !== "Resolved";
const errorText = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);
const when = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }) : "—";

type DialogState =
  | { kind: "acknowledge"; exception: ExceptionCase }
  | { kind: "assign"; exception: ExceptionCase }
  | { kind: "takeover"; exception: ExceptionCase }
  | { kind: "resolve"; exception: ExceptionCase }
  | { kind: "escalate"; exception: ExceptionCase }
  | null;

export function ExceptionsTriagePage() {
  const { data: exceptions, isLoading, isError, refetch, dataUpdatedAt } = useExceptions();
  const connected = useOpsConnection();
  const { can } = usePermission();
  const canEdit = can("exceptions", "edit");
  const canAssign = can("exceptions", "assign");
  const me = useSessionStore((s) => s.user);
  const pushToast = useUiStore((s) => s.pushToast);
  const owners = useExceptionOwners(canAssign);
  const assign = useAssignException();
  const [tab, setTab] = useState(TABS[0] ?? "All open");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [view, setView] = useState<ViewMode>("workspace");
  const [dialog, setDialog] = useState<DialogState>(null);

  const filtered = useMemo(() => {
    if (!exceptions) return [];
    if (tab === "All open") return exceptions.filter(isOpen);
    if (tab === "Escalated") return exceptions.filter((e) => isOpen(e) && e.escalated);
    return exceptions.filter((e) => e.category === tab);
  }, [exceptions, tab]);

  const grouped = useMemo(() => {
    const groups: Record<Severity, ExceptionCase[]> = { Critical: [], High: [], Medium: [] };
    for (const e of filtered) groups[listSeverityOf(e)].push(e);
    return groups;
  }, [filtered]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !exceptions) return <ErrorState message="Couldn't load exceptions." onRetry={() => refetch()} />;

  const selected = exceptions.find((e) => e.id === selectedId);
  const canSelfAssign = canAssign && !!me && (owners.data ?? []).some((o) => o.id === me.id);
  const open = exceptions.filter(isOpen);

  function assignToMe(exception: ExceptionCase) {
    if (!me) return;
    assign.mutate(
      { id: exception.id, ownerId: me.id },
      {
        onSuccess: () => {
          pushToast(
            exception.acknowledgedAt ? `${exception.order} assigned to you` : `${exception.order} acknowledged and assigned to you`,
            "success"
          );
          setDialog(null);
        },
        onError: (err) => pushToast(errorText(err, "Couldn't assign the exception"), "error"),
      }
    );
  }

  function requestAssignToMe(exception: ExceptionCase) {
    if (exception.ownerId && exception.ownerId !== me?.id) setDialog({ kind: "takeover", exception });
    else assignToMe(exception);
  }

  function actionsFor(exception: ExceptionCase, compact: boolean) {
    if (!isOpen(exception)) return null;
    const buttons = [];
    if (canEdit && !exception.acknowledgedAt) {
      buttons.push(
        <Button key="ack" size="sm" variant={compact ? "secondary" : "primary"} onClick={() => setDialog({ kind: "acknowledge", exception })}>
          <CheckCheck size={13} /> Acknowledge
        </Button>
      );
    }
    if (canSelfAssign && exception.ownerId !== me?.id) {
      buttons.push(
        <Button key="me" size="sm" variant="primary" isLoading={assign.isPending && assign.variables?.id === exception.id} onClick={() => requestAssignToMe(exception)}>
          <UserPlus size={13} /> Assign to me
        </Button>
      );
    }
    if (canAssign) {
      buttons.push(
        <button key="assign" type="button" className={styles.menuBtn} onClick={() => setDialog({ kind: "assign", exception })}>
          Assign owner
        </button>
      );
    }
    if (!compact && canEdit) {
      buttons.push(
        <Button key="resolve" size="sm" variant="primary" onClick={() => setDialog({ kind: "resolve", exception })}>
          Resolve
        </Button>,
        <Button key="escalate" size="sm" variant="secondary" onClick={() => setDialog({ kind: "escalate", exception })}>
          Escalate
        </Button>
      );
    }
    return buttons.length ? buttons : null;
  }

  const dialogs = (
    <>
      <AcknowledgeDialog state={dialog?.kind === "acknowledge" ? dialog.exception : null} onClose={() => setDialog(null)} />
      <AssignOwnerDialog state={dialog?.kind === "assign" ? dialog.exception : null} onClose={() => setDialog(null)} />
      <ConfirmDialog
        open={dialog?.kind === "takeover"}
        onOpenChange={(o) => { if (!o) setDialog(null); }}
        title={`Take over ${dialog?.exception.order ?? "this exception"}?`}
        description={`${dialog?.exception.owner ?? "Someone else"} owns it right now. You become the owner and it leaves their queue.`}
        confirmLabel="Take over"
        isLoading={assign.isPending}
        onConfirm={() => { if (dialog?.kind === "takeover") assignToMe(dialog.exception); }}
      />
      <ResolveDialog
        state={dialog?.kind === "resolve" ? dialog.exception : null}
        onClose={() => setDialog(null)}
      />
      <EscalateDialog state={dialog?.kind === "escalate" ? dialog.exception : null} onClose={() => setDialog(null)} />
    </>
  );

  if (selected) {
    const sev = detailSeverityOf(selected);
    const color = SEVERITY_COLOR[sev];
    const stage = ladderStage(selected);
    const actions = actionsFor(selected, false);

    return (
      <div className={styles.wrap}>
        <button type="button" className={styles.backLink} onClick={() => setSelectedId(undefined)}>
          ← Back to centre
        </button>

        <Card className={styles.detailHero} style={{ borderLeftColor: color.accent }}>
          <div className={styles.detailBadgeRow}>
            <span className={styles.sevPill} style={{ background: color.bg, color: color.accent }}>
              {sev}
            </span>
            <Badge label={selected.status.label} tone={selected.status.tone} />
          </div>
          <div className={styles.detailTitle}>{selected.type} · {selected.order}</div>

          <div className={styles.compareRow}>
            <div className={styles.compareBox}>
              <div className={styles.compareLabel}>What should have happened</div>
              <div className={styles.compareBody}>The order moves through fulfilment without intervention.</div>
            </div>
            <div className={styles.compareBox} style={{ background: color.bg }}>
              <div className={styles.compareLabel} style={{ color: color.accent }}>
                What actually happened
              </div>
              <div className={styles.compareBody} style={{ color: color.accent }}>
                {selected.type} · Raised {selected.raisedAt} ({selected.age} ago)
              </div>
            </div>
          </div>
        </Card>

        <div className={styles.detailBoard}>
          <div className={styles.detailCol}>
            <Card className={styles.card}>
              <div className={styles.sectionTitle}>Resolution path</div>
              <div className={styles.ladderRow}>
                {RESOLUTION_LADDER.map((step, i) => (
                  <div key={step} className={styles.ladderStep}>
                    <div className={styles.ladderStepInner}>
                      <span
                        className={styles.ladderBadge}
                        style={{
                          background: i < stage || stage === 4 ? "var(--brand)" : i === stage ? "var(--amber-tx)" : "var(--soft)",
                          color: i <= stage ? "#fff" : "var(--mu)",
                        }}
                      >
                        {i + 1}
                      </span>
                      <div className={styles.ladderName}>{step}</div>
                    </div>
                    {i < RESOLUTION_LADDER.length - 1 ? <span className={styles.ladderArrow}>›</span> : null}
                  </div>
                ))}
              </div>
              {actions ? <div className={styles.resolveRow}>{actions}</div> : null}
            </Card>

            <Card className={styles.card}>
              <div className={styles.sectionTitle}>Context</div>
              <div className={styles.contextGrid}>
                <Context label="Order" value={selected.order} />
                <Context label="Store" value={selected.store} />
                <Context label="Type" value={selected.type} />
                <Context label="Raised" value={selected.raisedAt} />
                <Context label="Owner" value={selected.owner} />
                <Context label="Age" value={selected.age} />
                <Context
                  label="Acknowledged"
                  value={selected.acknowledgedAt ? `${selected.acknowledgedBy ?? "—"} · ${when(selected.acknowledgedAt)}` : "Not yet"}
                />
                {selected.escalatedAt ? (
                  <Context label="Escalated" value={`${selected.escalatedTo ?? "—"} · ${when(selected.escalatedAt)} — ${selected.escalationReason ?? ""}`} />
                ) : null}
                {selected.resolvedAt ? (
                  <Context
                    label="Resolved"
                    value={`${selected.resolution ?? "Resolved"} by ${selected.resolvedBy ?? "—"} · ${when(selected.resolvedAt)} — ${selected.resolutionNote ?? ""}`}
                  />
                ) : null}
              </div>
            </Card>
          </div>

          <div className={styles.sideCol}>
            <Card className={styles.card}>
              <div className={styles.sectionTitleSm}>Activity</div>
              <div className={styles.timeline}>
                {(selected.history ?? []).length === 0 ? (
                  <div className={styles.timelineMeta}>No actions yet — detected {selected.raisedAt}.</div>
                ) : (
                  (selected.history ?? []).map((h, i) => (
                    <div key={`${h.at}-${i}`} className={styles.timelineRow}>
                      <span className={styles.timelineDot} data-current={i === 0} />
                      <div>
                        <div className={styles.timelineName}>{h.note ?? h.status}</div>
                        <div className={styles.timelineMeta}>
                          {h.actor ?? "System"} · {when(h.at)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className={styles.card}>
              <div className={styles.sectionTitleSm}>Jump to source</div>
              <div className={styles.linkedList}>
                <Link to="/orders" className={styles.linkedItem}>
                  <div className={styles.linkedLabel}>Order</div>
                  <div className={styles.linkedRef}>{selected.order}</div>
                </Link>
                <Link to="/stores" className={styles.linkedItem}>
                  <div className={styles.linkedLabel}>Dark store</div>
                  <div className={styles.linkedRef}>{selected.store}</div>
                </Link>
              </div>
            </Card>
          </div>
        </div>
        {dialogs}
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <LiveBar
        connected={connected}
        updatedAt={dataUpdatedAt}
        hint="New stuck, delayed and failed orders appear here as they are detected"
      />
      <KpiStrip
        moduleId="exceptions"
        kpis={[
          { value: String(open.length), label: "Open" },
          { value: String(open.filter((e) => !e.acknowledgedAt).length), label: "Unacknowledged" },
          { value: String(open.filter((e) => e.escalated).length), label: "Escalated" },
          { value: String(exceptions.length - open.length), label: "Resolved" },
          { value: String(filtered.length), label: "In this view" },
        ]}
      />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        <ViewToggle view={view} onChange={setView} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`Nothing in "${tab}"`} />
      ) : view === "list" ? (
        <RecordsListTable
          columns={CONFIG?.columns ?? []}
          rows={filtered.map(
            (e): WorkspaceRow => [e.id, e.order, e.store, e.type, e.raisedAt, e.owner, e.age, e.status]
          )}
          onRowClick={(i) => setSelectedId(filtered[i]!.id)}
        />
      ) : (
        <div className={styles.groups}>
          {SEVERITY_ORDER.map((sev) => {
            const cases = grouped[sev];
            const color = SEVERITY_COLOR[sev];
            return (
              <div key={sev}>
                <div className={styles.groupHeader}>
                  <span className={styles.groupDot} style={{ background: color.accent }} />
                  <div className={styles.groupName}>{sev}</div>
                  <span className={styles.groupCount} style={{ background: color.bg, color: color.accent }}>
                    {cases.length}
                  </span>
                </div>

                {cases.length > 0 ? (
                  <div className={styles.grid}>
                    {cases.map((exception) => {
                      const actions = actionsFor(exception, true);
                      return (
                        <Card
                          key={exception.id}
                          className={styles.card}
                          style={{ borderLeftColor: color.accent }}
                          onClick={() => setSelectedId(exception.id)}
                        >
                          <div className={styles.cardHeader}>
                            <div className={styles.exceptionId}>{exception.order}</div>
                            <Badge label={exception.status.label} tone={exception.status.tone} />
                          </div>

                          <div className={styles.refLine}>
                            {exception.raisedAt !== "—" ? `Raised: ${exception.raisedAt} · ` : ""}Owner: {exception.owner}
                          </div>

                          <div className={styles.statsGrid}>
                            <div className={styles.stat}>
                              <span className={styles.statLabel}>Store</span>
                              <span className={styles.statValue}>{exception.store}</span>
                            </div>
                            <div className={styles.stat}>
                              <span className={styles.statLabel}>Type</span>
                              <span className={styles.statValue}>{exception.type}</span>
                            </div>
                            <div className={styles.stat}>
                              <span className={styles.statLabel}>Age</span>
                              <span className={styles.statValue}>{exception.age}</span>
                            </div>
                          </div>

                          {actions ? (
                            <div
                              className={styles.actionsRow}
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => e.stopPropagation()}
                              role="presentation"
                            >
                              {actions}
                            </div>
                          ) : null}
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className={styles.groupEmpty}>Nothing at this severity right now.</div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {dialogs}
    </div>
  );
}

function Context({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.contextCell}>
      <div className={styles.contextLabel}>{label}</div>
      <div className={styles.contextValue}>{value}</div>
    </div>
  );
}

function AcknowledgeDialog({ state, onClose }: { state: ExceptionCase | null; onClose: () => void }) {
  const acknowledge = useAcknowledgeException();
  const pushToast = useUiStore((s) => s.pushToast);
  const [note, setNote] = useState("");
  const close = () => {
    setNote("");
    onClose();
  };
  return (
    <ConfirmDialog
      open={!!state}
      onOpenChange={(o) => { if (!o) close(); }}
      title={`Acknowledge ${state?.type ?? "exception"} on ${state?.order ?? ""}?`}
      description={state?.ownerId ? "Records you and the time as acknowledging it." : "Records you and the time, and makes you the owner since nobody owns it yet."}
      confirmLabel="Acknowledge"
      isLoading={acknowledge.isPending}
      onConfirm={() => {
        if (!state) return;
        acknowledge.mutate(
          { id: state.id, note: note.trim() || undefined },
          {
            onSuccess: () => {
              pushToast(`${state.order} acknowledged`, "success");
              close();
            },
            onError: (err) => pushToast(errorText(err, "Couldn't acknowledge the exception"), "error"),
          }
        );
      }}
    >
      <textarea
        className={styles.input}
        rows={2}
        maxLength={300}
        value={note}
        placeholder="Note (optional)"
        aria-label="Acknowledgement note"
        onChange={(e) => setNote(e.target.value)}
      />
    </ConfirmDialog>
  );
}

function AssignOwnerDialog({ state, onClose }: { state: ExceptionCase | null; onClose: () => void }) {
  const owners = useExceptionOwners(!!state);
  const assign = useAssignException();
  const pushToast = useUiStore((s) => s.pushToast);
  const [ownerId, setOwnerId] = useState("");
  const [touched, setTouched] = useState(false);
  const close = () => {
    setOwnerId("");
    setTouched(false);
    onClose();
  };
  const problem = !ownerId ? "Choose an owner" : ownerId === state?.ownerId ? `Already owned by ${state?.owner}` : null;
  const submit = () => {
    setTouched(true);
    if (!state || problem) return;
    const name = owners.data?.find((o) => o.id === ownerId)?.name ?? "owner";
    assign.mutate(
      { id: state.id, ownerId },
      {
        onSuccess: () => {
          pushToast(`${state.order} assigned to ${name} — they've been notified`, "success");
          close();
        },
        onError: (err) => pushToast(errorText(err, "Couldn't assign the exception"), "error"),
      }
    );
  };
  return (
    <Dialog
      open={!!state}
      onOpenChange={(o) => { if (!o) close(); }}
      title="Assign owner"
      description={state ? `${state.type} on ${state.order} · currently ${state.owner}` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={close}>Cancel</Button>
          <Button variant="primary" isLoading={assign.isPending} disabled={touched && !!problem} onClick={submit}>
            Assign
          </Button>
        </>
      }
    >
      <label className={styles.fieldLabel} htmlFor="exc-owner">Owner</label>
      <select
        id="exc-owner"
        className={styles.input}
        value={ownerId}
        disabled={owners.isLoading}
        onChange={(e) => setOwnerId(e.target.value)}
      >
        <option value="">{owners.isLoading ? "Loading…" : "Choose a team member"}</option>
        {(owners.data ?? []).map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
      {owners.isError ? <div className={styles.fieldError}>Couldn't load team members.</div> : null}
      {touched && problem ? <div className={styles.fieldError}>{problem}</div> : null}
    </Dialog>
  );
}

function ResolveDialog({ state, onClose }: { state: ExceptionCase | null; onClose: () => void }) {
  const resolve = useResolveException();
  const pushToast = useUiStore((s) => s.pushToast);
  const [resolution, setResolution] = useState<ExceptionResolution | "">("");
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);
  const close = () => {
    setResolution("");
    setNote("");
    setTouched(false);
    onClose();
  };
  const trimmed = note.trim();
  const problems = {
    resolution: !resolution ? "Choose how it was resolved" : null,
    note: trimmed.length < 5 ? "Describe what was done (at least 5 characters)" : trimmed.length > 500 ? "500 characters max" : null,
  };
  const invalid = Boolean(problems.resolution || problems.note);
  const submit = () => {
    setTouched(true);
    if (!state || invalid || !resolution) return;
    resolve.mutate(
      { id: state.id, resolution, note: trimmed },
      {
        onSuccess: () => {
          pushToast(`${state.order} resolved — moved to Resolved`, "success");
          close();
        },
        onError: (err) => pushToast(errorText(err, "Couldn't resolve the exception"), "error"),
      }
    );
  };
  return (
    <Dialog
      open={!!state}
      onOpenChange={(o) => { if (!o) close(); }}
      title="Resolve exception"
      description={state ? `${state.type} on ${state.order}` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={close}>Cancel</Button>
          <Button variant="primary" isLoading={resolve.isPending} disabled={touched && invalid} onClick={submit}>
            Resolve
          </Button>
        </>
      }
    >
      <label className={styles.fieldLabel} htmlFor="exc-resolution">Resolution</label>
      <select
        id="exc-resolution"
        className={styles.input}
        value={resolution}
        onChange={(e) => setResolution(e.target.value as ExceptionResolution)}
      >
        <option value="">Choose an outcome</option>
        {Object.entries(EXCEPTION_RESOLUTIONS).map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>
      {touched && problems.resolution ? <div className={styles.fieldError}>{problems.resolution}</div> : null}
      <label className={styles.fieldLabel} htmlFor="exc-resolution-note">What was done</label>
      <textarea
        id="exc-resolution-note"
        className={styles.input}
        rows={3}
        maxLength={500}
        value={note}
        placeholder="e.g. Refunded ₹240 to UPI, customer informed"
        onChange={(e) => setNote(e.target.value)}
      />
      {touched && problems.note ? <div className={styles.fieldError}>{problems.note}</div> : null}
    </Dialog>
  );
}

function EscalateDialog({ state, onClose }: { state: ExceptionCase | null; onClose: () => void }) {
  const escalate = useEscalateException();
  const pushToast = useUiStore((s) => s.pushToast);
  const [target, setTarget] = useState<EscalationTarget | "">("");
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const close = () => {
    setTarget("");
    setReason("");
    setTouched(false);
    onClose();
  };
  const trimmed = reason.trim();
  const sameTarget = !!target && state?.escalated && state.escalatedTo === ESCALATION_TARGETS[target];
  const problems = {
    target: !target ? "Choose who to escalate to" : sameTarget ? `Already escalated to ${ESCALATION_TARGETS[target]}` : null,
    reason: trimmed.length < 10 ? "Give a reason (at least 10 characters)" : trimmed.length > 300 ? "300 characters max" : null,
  };
  const invalid = Boolean(problems.target || problems.reason);
  const submit = () => {
    setTouched(true);
    if (!state || invalid || !target) return;
    escalate.mutate(
      { id: state.id, escalateTo: target, reason: trimmed },
      {
        onSuccess: () => {
          pushToast(`${state.order} escalated to ${ESCALATION_TARGETS[target]}`, "success");
          close();
        },
        onError: (err) => pushToast(errorText(err, "Couldn't escalate the exception"), "error"),
      }
    );
  };
  return (
    <Dialog
      open={!!state}
      onOpenChange={(o) => { if (!o) close(); }}
      title="Escalate exception"
      description={state ? `${state.type} on ${state.order}${state.escalatedTo ? ` · currently with ${state.escalatedTo}` : ""}` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={close}>Cancel</Button>
          <Button variant="primary" isLoading={escalate.isPending} disabled={touched && invalid} onClick={submit}>
            Escalate
          </Button>
        </>
      }
    >
      <label className={styles.fieldLabel} htmlFor="exc-escalate-to">Escalate to</label>
      <select
        id="exc-escalate-to"
        className={styles.input}
        value={target}
        onChange={(e) => setTarget(e.target.value as EscalationTarget)}
      >
        <option value="">Choose a team</option>
        {Object.entries(ESCALATION_TARGETS).map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>
      {touched && problems.target ? <div className={styles.fieldError}>{problems.target}</div> : null}
      <label className={styles.fieldLabel} htmlFor="exc-escalate-reason">Reason</label>
      <textarea
        id="exc-escalate-reason"
        className={styles.input}
        rows={3}
        maxLength={300}
        value={reason}
        placeholder="Why this needs attention now"
        onChange={(e) => setReason(e.target.value)}
      />
      {touched && problems.reason ? <div className={styles.fieldError}>{problems.reason}</div> : null}
    </Dialog>
  );
}
