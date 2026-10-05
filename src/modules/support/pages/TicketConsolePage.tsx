import { useMemo, useState } from "react";
import { MessageCircle, Send, StickyNote, Ticket } from "lucide-react";
import {
  useSupportTickets,
  useSupportTicket,
  useReplyToTicket,
  useSetTicketStatus,
  useWorkerChats,
} from "@/modules/support/hooks/useSupportTickets";
import { WorkerLiveChat } from "@/modules/support/components/WorkerLiveChat";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { SupportWorkerKind } from "@/types/supportTicket";
import type { ModuleId } from "@/constants/nav";
import styles from "./TicketConsolePage.module.css";

const MODULE_BY_KIND: Record<SupportWorkerKind, ModuleId> = {
  rider: "rider-support",
  picker: "picker-support",
};

const TABS = ["My queue", "Open", "Urgent", "Waiting", "Escalated", "Resolved"];

function tabsFor(status: string | undefined, priority: string | undefined): string[] {
  const s = status ?? "";
  const tabs = ["My queue"];
  if (s === "Investigating" || s === "Open") tabs.push("Open");
  if (priority === "P1") tabs.push("Urgent");
  if (s.startsWith("Waiting")) tabs.push("Waiting");
  if (s === "Escalated") tabs.push("Escalated");
  if (s === "Resolved") tabs.push("Resolved");
  return tabs;
}

export function TicketConsolePage({ kind }: { kind: SupportWorkerKind }) {
  const [mode, setMode] = useState<"tickets" | "chat">("tickets");
  const { data: tickets, isLoading, isError, refetch } = useSupportTickets(kind);
  const { data: chats } = useWorkerChats(kind, mode === "tickets");
  const chatUnread = (chats ?? []).reduce((n, c) => n + c.unread, 0);
  const [tab, setTab] = useState(TABS[0] as string);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [reply, setReply] = useState("");
  const [noteText, setNoteText] = useState("");
  const replyMutation = useReplyToTicket(kind);
  const setStatus = useSetTicketStatus(kind);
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
  const canReply = can(MODULE_BY_KIND[kind], "edit");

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

  const open = tickets.filter((t) => (t.status?.label ?? "") !== "Resolved").length;
  const urgent = tickets.filter((t) => t.priority === "P1").length;
  const waiting = tickets.filter((t) => (t.status?.label ?? "").startsWith("Waiting")).length;
  const escalated = tickets.filter((t) => (t.status?.label ?? "") === "Escalated").length;

  function sendReply() {
    if (!selected || !reply.trim()) return;
    replyMutation.mutate(
      { id: selected.id, text: reply, internal: false },
      { onSuccess: () => setReply(""), onError: () => pushToast("Couldn't send reply", "error") }
    );
  }

  function addNote() {
    if (!selected || !noteText.trim()) return;
    replyMutation.mutate(
      { id: selected.id, text: noteText, internal: true },
      { onSuccess: () => setNoteText(""), onError: () => pushToast("Couldn't add note", "error") }
    );
  }

  function changeStatus(label: string, tone: "green" | "amber" | "red" | "blue" | "grey") {
    if (!selected) return;
    setStatus.mutate(
      { id: selected.id, status: { label, tone } },
      {
        onSuccess: () => pushToast(`${selected.context !== "—" ? selected.context : "Ticket"} marked ${label}`, "success"),
        onError: (e) => pushToast((e as Error).message || "Couldn't update ticket", "error"),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      {modeSwitch}
      <KpiStrip
        moduleId={MODULE_BY_KIND[kind]}
        kpis={[
          { value: String(open), label: "Open" },
          { value: String(urgent), label: "Urgent", color: urgent ? "var(--red-tx)" : undefined },
          { value: String(waiting), label: "Waiting", color: waiting ? "var(--amber-tx)" : undefined },
          { value: String(escalated), label: "Escalated", color: escalated ? "var(--red-tx)" : undefined },
        ]}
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
                  {t.priority} · {t.age}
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
              </div>

              <div className={styles.thread}>
                {selected.thread.length === 0 ? (
                  <div className={styles.emptyThread}>No messages yet.</div>
                ) : (
                  selected.thread.map((m, i) => (
                    <div key={i} className={styles.message} data-internal={m.internal}>
                      <div className={styles.messageHead}>
                        <span className={styles.messageFrom}>{m.from}</span>
                        <span className={styles.messageTime}>{m.time}</span>
                      </div>
                      <div className={styles.messageText}>{m.text}</div>
                    </div>
                  ))
                )}
              </div>

              {canReply ? (
                <>
                  <div className={styles.composer}>
                    <textarea
                      className={styles.composerInput}
                      placeholder={`Reply to ${selected.person}`}
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      rows={2}
                    />
                    <Button size="sm" variant="primary" onClick={sendReply} isLoading={replyMutation.isPending}>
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
                    <Button size="sm" onClick={addNote} isLoading={replyMutation.isPending}>
                      <StickyNote size={13} /> Add note
                    </Button>
                  </div>
                </>
              ) : null}

              <div className={styles.actionsRow}>
                <Button size="sm" onClick={() => changeStatus("Escalated", "red")}>
                  Escalate
                </Button>
                <Button size="sm" onClick={() => changeStatus("Resolved", "green")}>
                  Resolve ticket
                </Button>
                <Button size="sm" onClick={() => changeStatus("Closed", "grey")}>
                  Close ticket
                </Button>
                {kind === "rider" ? (
                  <Button size="sm" onClick={() => pushToast(`Earning adjustment opened for ${selected.person}`, "info")}>
                    Adjust earning
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => pushToast(`Scanner ticket raised for ${selected.person}`, "info")}>
                    Raise scanner ticket
                  </Button>
                )}
              </div>
            </Card>
          ) : null}
        </div>
      )}
    </div>
  );
}
