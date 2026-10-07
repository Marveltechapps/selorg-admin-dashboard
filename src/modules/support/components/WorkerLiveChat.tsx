import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { getSocket } from "@/lib/socket";
import {
  useWorkerChats,
  useWorkerChat,
  useSendWorkerChat,
  useMarkWorkerChatRead,
  useSetWorkerChatStatus,
} from "@/modules/support/hooks/useSupportTickets";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { useUiStore } from "@/store/uiStore";
import type { SupportWorkerKind } from "@/types/supportTicket";
import base from "@/modules/support/pages/TicketConsolePage.module.css";
import styles from "./WorkerLiveChat.module.css";

const FILTERS = ["Open", "Unread", "Resolved", "All"] as const;
type Filter = (typeof FILTERS)[number];

function timeLabel(at: string | null): string {
  if (!at) return "";
  const d = new Date(at);
  const sameDay = d.toDateString() === new Date().toDateString();
  return d.toLocaleString("en-IN", sameDay ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function WorkerLiveChat({ kind, canReply }: { kind: SupportWorkerKind; canReply: boolean }) {
  const label = kind === "rider" ? "rider" : "picker";
  const queryClient = useQueryClient();
  const { data: chats, isLoading, isError, refetch } = useWorkerChats(kind);
  const [filter, setFilter] = useState<Filter>("Open");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [text, setText] = useState("");
  const send = useSendWorkerChat(kind);
  const markRead = useMarkWorkerChatRead(kind);
  const setStatus = useSetWorkerChatStatus(kind);
  const pushToast = useUiStore((s) => s.pushToast);
  const threadRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const rows = chats ?? [];
    if (filter === "Open") return rows.filter((c) => c.status === "open");
    if (filter === "Unread") return rows.filter((c) => c.unread > 0);
    if (filter === "Resolved") return rows.filter((c) => c.status === "resolved");
    return rows;
  }, [chats, filter]);

  const activeId = selectedId && filtered.some((c) => c.id === selectedId) ? selectedId : filtered[0]?.id;
  const { data: thread } = useWorkerChat(kind, activeId);
  const active = thread && thread.conversation.id === activeId ? thread.conversation : filtered.find((c) => c.id === activeId);
  const unreadOnActive = filtered.find((c) => c.id === activeId)?.unread ?? 0;

  useEffect(() => {
    setText("");
  }, [activeId]);

  useEffect(() => {
    if (activeId && unreadOnActive > 0 && !markRead.isPending) markRead.mutate(activeId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, unreadOnActive]);

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight });
  }, [thread?.messages.length, activeId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onChat = (payload: { workforceRole?: string }) => {
      if (payload?.workforceRole && payload.workforceRole !== kind) return;
      void queryClient.invalidateQueries({ queryKey: ["worker-chats", kind] });
    };
    socket.on("support:chat", onChat);
    socket.on("order:chat", onChat);
    return () => {
      socket.off("support:chat", onChat);
      socket.off("order:chat", onChat);
    };
  }, [kind, queryClient]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !chats) return <ErrorState message="Couldn't load live chats." onRetry={() => refetch()} />;

  function submit() {
    const body = text.trim();
    if (!activeId || !body) return;
    send.mutate(
      { id: activeId, text: body },
      { onSuccess: () => setText(""), onError: (e) => pushToast((e as Error).message || "Couldn't send message", "error") },
    );
  }

  function toggleStatus() {
    if (!active) return;
    const next = active.status === "open" ? "resolved" : "open";
    setStatus.mutate(
      { id: active.id, status: next },
      {
        onSuccess: () => pushToast(next === "resolved" ? `Chat with ${active.name} resolved` : `Chat with ${active.name} reopened`, "success"),
        onError: (e) => pushToast((e as Error).message || "Couldn't update chat", "error"),
      },
    );
  }

  return (
    <>
      <div className={base.tabs}>
        {FILTERS.map((f) => (
          <button key={f} type="button" className={base.tabChip} data-active={f === filter} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={kind === "rider" ? "No order chats right now" : filter === "Open" ? `No ${label}s are chatting right now` : `No chats in "${filter}"`}
          description={kind === "rider"
            ? "Each delivery has its own chat. Messages appear here while the rider is on that order."
            : `Messages sent from the ${label} app's support chat appear here and refresh every few seconds.`}
        />
      ) : (
        <div className={base.board}>
          <Card className={base.queue}>
            {filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                className={base.queueRow}
                data-selected={c.id === activeId}
                onClick={() => setSelectedId(c.id)}
              >
                <div className={base.queueTop}>
                  <span className={base.queuePerson}>{c.name}</span>
                  {c.unread > 0 ? (
                    <span className={styles.unread}>{c.unread}</span>
                  ) : (
                    <Badge label={c.status === "open" ? "Open" : "Resolved"} tone={c.status === "open" ? "blue" : "green"} />
                  )}
                </div>
                <div className={base.queueIssue}>{c.lastMessage || "No messages yet"}</div>
                <div className={base.queueMeta}>
                  {c.phone ? `${c.phone} · ` : ""}
                  {timeLabel(c.lastMessageAt)}
                </div>
              </button>
            ))}
          </Card>

          {active ? (
            <Card className={`${base.detail} ${styles.chatCard}`}>
              <div className={base.detailHeader}>
                <div>
                  <div className={base.detailTitle}>{active.name}</div>
                  <div className={base.detailMeta}>
                    {kind === "rider" ? `Order chat${active.phone ? ` · ${active.phone}` : ""}` : `Picker live chat${active.phone ? ` · ${active.phone}` : ""}`}
                  </div>
                </div>
                <Badge label={active.status === "open" ? "Open" : "Resolved"} tone={active.status === "open" ? "blue" : "green"} />
              </div>

              <div ref={threadRef} className={styles.thread}>
                {(thread?.messages ?? []).length === 0 ? (
                  <div className={base.emptyThread}>No messages yet.</div>
                ) : (
                  thread!.messages.map((m) => (
                    <div key={m.id} className={styles.bubbleRow} data-mine={!m.fromWorker}>
                      <div className={styles.bubble} data-mine={!m.fromWorker}>
                        <div className={styles.bubbleText}>{m.text}</div>
                        <div className={styles.bubbleMeta}>
                          {m.sender} · {timeLabel(m.at)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {canReply && active.status === "open" ? (
                <div className={base.composer}>
                  <textarea
                    className={base.composerInput}
                    placeholder={`Message ${active.name} — Enter to send, Shift+Enter for a new line`}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        submit();
                      }
                    }}
                    rows={2}
                  />
                  <Button size="sm" variant="primary" onClick={submit} isLoading={send.isPending} disabled={!text.trim()}>
                    <Send size={13} /> Send
                  </Button>
                </div>
              ) : null}

              {canReply && kind !== "rider" ? (
                <div className={base.actionsRow}>
                  <Button size="sm" onClick={toggleStatus} isLoading={setStatus.isPending}>
                    {active.status === "open" ? "Resolve chat" : "Reopen chat"}
                  </Button>
                </div>
              ) : null}
            </Card>
          ) : null}
        </div>
      )}
    </>
  );
}
