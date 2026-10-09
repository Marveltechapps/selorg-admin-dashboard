import { useMemo, useState } from "react";
import { MessageCircle, Send, StickyNote, Ticket } from "lucide-react";
import {
  useSupportTickets,
  useSupportTicket,
  useReplyToTicket,
  useAssignAgent,
  useSupportAgents,
  useSetTicketStatus,
  useWorkerChats,
} from "@/modules/support/hooks/useSupportTickets";
import { WorkerLiveChat } from "@/modules/support/components/WorkerLiveChat";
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
import type { SupportTicket, SupportWorkerKind } from "@/types/supportTicket";
import type { ModuleId } from "@/constants/nav";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import styles from "./TicketConsolePage.module.css";

const MODULE_BY_KIND: Record<SupportWorkerKind, ModuleId> = {
  rider: "rider-support",
  picker: "picker-support",
};

const TABS = ["All", "Open", "Urgent", "Waiting", "Escalated", "Resolved"];

type Tone = SupportTicket["status"]["tone"];
type StatusAction = { label: string; tone: Tone; verb: string; description: string };

const ACTIONS = {
  Escalated: { label: "Escalated", tone: "red", verb: "Escalate", description: "The ticket is flagged urgent and handed to ops." },
  Resolved: { label: "Resolved", tone: "green", verb: "Resolve", description: "The worker sees the ticket as resolved. You can reopen it later." },
  Closed: { label: "Closed", tone: "grey", verb: "Close", description: "Closed tickets leave the active queue. You can reopen it later." },
  Open: { label: "Open", tone: "blue", verb: "Reopen", description: "The ticket moves back into the open queue." },
} satisfies Record<string, StatusAction>;

const isDone = (label: string) => label === "Resolved" || label === "Closed";

function tabsFor(status: string, priority: string): string[] {
  const tabs = ["All"];
  if (isDone(status)) return [...tabs, "Resolved"];
  if (status === "Open" || status === "Investigating") tabs.push("Open");
  if (priority === "P1") tabs.push("Urgent");
  if (status.startsWith("Waiting")) tabs.push("Waiting");
  if (status === "Escalated") tabs.push("Escalated");
  return tabs;
}

function errMessage(e: unknown) {
  return (e as Error)?.message || "Something went wrong";
}

export function TicketConsolePage({ kind }: { kind: SupportWorkerKind }) {
  const moduleId = MODULE_BY_KIND[kind];
  const [mode, setMode] = useState<"tickets" | "chat">("tickets");
  const { data: tickets, isLoading, isError, refetch, dataUpdatedAt } = useSupportTickets(kind);
  const connected = useOpsConnection();
  const { data: chats } = useWorkerChats(kind);
  const chatUnread = (chats ?? []).reduce((n, c) => n + c.unread, 0);
  const [tab, setTab] = useState(TABS[0] as string);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [reply, setReply] = useState("");
  const [noteText, setNoteText] = useState("");
  const [pendingAction, setPendingAction] = useState<StatusAction | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignAgentId, setAssignAgentId] = useState("");
  const replyMutation = useReplyToTicket(kind);
  const assign = useAssignAgent(kind);
  const setStatus = useSetTicketStatus(kind);
  const { data: agents = [] } = useSupportAgents(kind, assignOpen);
  const pushToast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();

  const filtered = useMemo(
    () => (tickets ?? []).filter((t) => tabsFor(t.status.label, t.priority).includes(tab)),
    [tickets, tab]
  );
  const activeId = selectedId && filtered.some((t) => t.id === selectedId) ? selectedId : filtered[0]?.id;
  const { data: detail } = useSupportTicket(kind, mode === "tickets" ? activeId : undefined);
  const listRow = tickets?.find((t) => t.id === activeId);
  const selected = detail && detail.id === activeId ? detail : listRow;
  const canReply = can(moduleId, "edit");
  const canAssign = can(moduleId, "assign");
  const busy = setStatus.isPending || assign.isPending;

  const modeSwitch = (
    <div className={styles.modeSwitch} role="tablist">
      <button type="button" role="tab" className={styles.modeBtn} data-active={mode === "tickets"} onClick={() => setMode("tickets")}>
        <Ticket size={13} /> Tickets
      </button>
      <button type="button" role="tab" className={styles.modeBtn} data-active={mode === "chat"} onClick={() => setMode("chat")}>
        <MessageCircle size={13} /> Live chat
        {chatUnread > 0 ? <span className={styles.modeCount}>{chatUnread}</span> : null}
      </button>
    </div>
  );

  if (mode === "chat") {
    return (
      <div className={styles.wrap}>
        {modeSwitch}
        <WorkerLiveChat kind={kind} canReply={canReply} />
      </div>
    );
  }

  if (isLoading) return <CardSkeleton />;
  if (isError || !tickets) return <ErrorState message="Couldn't load tickets." onRetry={() => refetch()} />;

  const active = tickets.filter((t) => !isDone(t.status.label));
  const unassigned = active.filter((t) => t.agent === "Unassigned").length;
  const urgent = active.filter((t) => t.priority === "P1").length;
  const waiting = active.filter((t) => t.status.label.startsWith("Waiting")).length;
  const escalated = active.filter((t) => t.status.label === "Escalated").length;
  const label = selected ? (selected.context !== "—" ? selected.context : "Ticket") : "Ticket";

  function sendReply() {
    if (!selected || !reply.trim()) return;
    replyMutation.mutate(
      { id: selected.id, text: reply.trim(), internal: false },
      {
        onSuccess: () => { setReply(""); pushToast(`Reply sent to ${selected.person}`, "success"); },
        onError: (e) => pushToast(errMessage(e) || "Couldn't send reply", "error"),
      }
    );
  }

  function addNote() {
    if (!selected || !noteText.trim()) return;
    replyMutation.mutate(
      { id: selected.id, text: noteText.trim(), internal: true },
      {
        onSuccess: () => { setNoteText(""); pushToast("Internal note added", "success"); },
        onError: (e) => pushToast(errMessage(e) || "Couldn't add note", "error"),
      }
    );
  }

  function confirmStatus() {
    if (!selected || !pendingAction) return;
    const { id, priority } = selected;
    const action = pendingAction;
    setStatus.mutate(
      { id, status: { label: action.label, tone: action.tone } },
      {
        onSuccess: () => {
          pushToast(`${label} ${action.label === "Open" ? "reopened" : `marked ${action.label}`}`, "success");
          setPendingAction(null);
          const tabs = tabsFor(action.label, priority);
          if (!tabs.includes(tab)) setTab(tabs[1] ?? "All");
          setSelectedId(id);
        },
        onError: (e) => pushToast(errMessage(e), "error"),
      }
    );
  }

  function assignToMe() {
    if (!selected) return;
    assign.mutate(
      { id: selected.id, agent: "" },
      { onSuccess: () => pushToast(`${label} assigned to you`, "success"), onError: (e) => pushToast(errMessage(e), "error") }
    );
  }

  function submitAssign() {
    if (!selected) return;
    const agent = agents.find((a) => a.id === assignAgentId);
    if (!agent) { pushToast("Choose an agent", "error"); return; }
    assign.mutate(
      { id: selected.id, agent: agent.id },
      {
        onSuccess: () => { pushToast(`${label} assigned to ${agent.name}`, "success"); setAssignOpen(false); setAssignAgentId(""); },
        onError: (e) => pushToast(errMessage(e), "error"),
      }
    );
  }

  const done = selected ? isDone(selected.status.label) : false;

  return (
    <div className={styles.wrap}>
      {modeSwitch}
      <KpiStrip
        moduleId={moduleId}
        kpis={[
          { value: String(active.length), label: "Open" },
          { value: String(unassigned), label: "Unassigned", color: unassigned ? "var(--amber-tx)" : undefined },
          { value: String(urgent), label: "Urgent", color: urgent ? "var(--red-tx)" : undefined },
          { value: String(waiting), label: "Waiting", color: waiting ? "var(--amber-tx)" : undefined },
          { value: String(escalated), label: "Escalated", color: escalated ? "var(--red-tx)" : undefined },
        ]}
      />
      <LiveBar
        connected={connected}
        updatedAt={dataUpdatedAt}
        hint={connected ? `Updates as soon as a ${kind} raises a ticket or anyone replies, assigns or changes its status.` : "Socket reconnecting — refreshing on a short timer."}
      />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No tickets in "${tab}"`} />
      ) : (
        <div className={styles.board}>
          <Card className={styles.queue}>
            {filtered.map((t) => (
              <button
                key={t.id}
                type="button"
                className={styles.queueRow}
                data-selected={t.id === activeId}
                onClick={() => setSelectedId(t.id)}
              >
                <div className={styles.queueTop}>
                  <span className={styles.queueId}>{t.context !== "—" ? t.context : t.id}</span>
                  <Badge label={t.status.label} tone={t.status.tone} />
                </div>
                <div className={styles.queuePerson}>{t.person}</div>
                <div className={styles.queueIssue}>{t.issue}</div>
                <div className={styles.queueMeta}>
                  {t.priority} · {t.age} · {t.agent}
                </div>
              </button>
            ))}
          </Card>

          {selected ? (
            <Card className={styles.detail}>
              <div className={styles.detailHeader}>
                <div>
                  <div className={styles.detailTitle}>{selected.issue}</div>
                  <div className={styles.detailMeta}>
                    {selected.context !== "—" ? selected.context : selected.id} · {selected.person}
                  </div>
                </div>
                <Badge label={selected.status.label} tone={selected.status.tone} />
              </div>

              <div className={styles.assignRow}>
                <span className={styles.assignLabel}>Agent</span>
                <span>{selected.agent}</span>
                {canAssign && !done ? (
                  <>
                    <Button size="sm" onClick={assignToMe} disabled={busy}>Assign to me</Button>
                    <Button size="sm" onClick={() => setAssignOpen(true)} disabled={busy}>Assign agent</Button>
                  </>
                ) : null}
              </div>

              <div className={styles.thread}>
                {selected.thread.length === 0 ? (
                  <div className={styles.emptyThread}>No messages yet.</div>
                ) : (
                  selected.thread.map((m, i) =>
                    m.system ? (
                      <div key={i} className={styles.activity}>
                        {m.text} · {m.from} · {m.time}
                      </div>
                    ) : (
                      <div key={i} className={styles.message} data-internal={m.internal}>
                        <div className={styles.messageHead}>
                          <span className={styles.messageFrom}>{m.from}</span>
                          <span className={styles.messageTime}>{m.time}</span>
                        </div>
                        <div className={styles.messageText}>{m.text}</div>
                      </div>
                    )
                  )
                )}
              </div>

              {canReply && !done ? (
                <>
                  <div className={styles.composer}>
                    <textarea
                      className={styles.composerInput}
                      placeholder={`Reply to ${selected.person}`}
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      rows={2}
                    />
                    <Button size="sm" variant="primary" onClick={sendReply} isLoading={replyMutation.isPending} disabled={!reply.trim()}>
                      <Send size={13} /> Reply
                    </Button>
                  </div>
                  <div className={styles.composer}>
                    <textarea
                      className={styles.composerInput}
                      placeholder="Internal note (not visible to the worker)"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      rows={2}
                    />
                    <Button size="sm" onClick={addNote} isLoading={replyMutation.isPending} disabled={!noteText.trim()}>
                      <StickyNote size={13} /> Add note
                    </Button>
                  </div>
                </>
              ) : null}

              {canReply ? (
                <div className={styles.actionsRow}>
                  {done ? (
                    <Button size="sm" onClick={() => setPendingAction(ACTIONS.Open)} disabled={busy}>
                      Reopen ticket
                    </Button>
                  ) : (
                    <>
                      {selected.status.label !== "Escalated" ? (
                        <Button size="sm" onClick={() => setPendingAction(ACTIONS.Escalated)} disabled={busy}>
                          Escalate
                        </Button>
                      ) : null}
                      <Button size="sm" onClick={() => setPendingAction(ACTIONS.Resolved)} disabled={busy}>
                        Resolve ticket
                      </Button>
                      <Button size="sm" onClick={() => setPendingAction(ACTIONS.Closed)} disabled={busy}>
                        Close ticket
                      </Button>
                    </>
                  )}
                </div>
              ) : null}
            </Card>
          ) : null}
        </div>
      )}

      <ConfirmDialog
        open={pendingAction !== null}
        onOpenChange={(open) => { if (!open) setPendingAction(null); }}
        title={pendingAction ? `${pendingAction.verb} ${label}?` : ""}
        description={pendingAction?.description}
        confirmLabel={pendingAction?.verb}
        tone={pendingAction?.label === "Escalated" ? "danger" : "primary"}
        isLoading={setStatus.isPending}
        onConfirm={confirmStatus}
      />

      <Dialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        title={`Assign ${label}`}
        description="The agent gets an email and the ticket shows their name in the queue."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setAssignOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={assign.isPending} onClick={submitAssign} disabled={!assignAgentId}>Assign</Button>
          </>
        }
      >
        <label className={styles.fieldLabel}>
          Agent
          <select className={styles.fieldInput} value={assignAgentId} onChange={(e) => setAssignAgentId(e.target.value)}>
            <option value="">Choose an agent…</option>
            {agents.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.email}</option>)}
          </select>
        </label>
      </Dialog>
    </div>
  );
}
