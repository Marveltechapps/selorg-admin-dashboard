import { useEffect, useMemo, useState } from "react";
import { Send, Pencil, Trash2, Plus } from "lucide-react";
import {
  useCxTickets,
  useCxTicket,
  useCreateCxTicket,
  useReplyToCxTicket,
  useSetCxTicketStatus,
  useAssignCxAgent,
  useEscalateCxTicket,
  useRefundCxTicket,
  useSetCxTicketPriority,
  useSupportAgents,
} from "@/modules/commerce/hooks/useCxTickets";
import {
  useFaqs,
  useCreateFaq,
  useUpdateFaq,
  useDeleteFaq,
  FAQ_CATEGORIES,
  type FaqItem,
  type FaqInput,
} from "@/modules/commerce/hooks/useFaqs";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { CxTicket, CxTicketCreateInput } from "@/types/commerce";
import type { Tone } from "@/types/common";
import styles from "./SupportPage.module.css";

const TABS = ["Live chat", "Open tickets", "Escalations", "Resolved", "All", "FAQs"] as const;
type Tab = (typeof TABS)[number];

const DONE_LABELS = new Set(["Resolved", "Closed"]);
const TICKET_CATEGORIES = ["order", "payment", "delivery", "account", "technical", "feedback"];
const PRIORITIES = ["low", "medium", "high", "urgent"];
const CHANNELS: Array<{ id: string; label: string }> = [
  { id: "phone", label: "Phone" },
  { id: "email", label: "Email" },
  { id: "chat", label: "Chat" },
  { id: "in_app", label: "In-App" },
];
const ESCALATION_TARGETS: Array<{ id: string; label: string }> = [
  { id: "admin", label: "Admin" },
  { id: "finance", label: "Finance" },
  { id: "darkstore", label: "Darkstore" },
  { id: "rider_ops", label: "Rider ops" },
];
const PRIORITY_TONE: Record<string, Tone> = { low: "grey", medium: "blue", high: "amber", urgent: "red" };

interface FaqForm { question: string; answer: string; category: string; order: string; isActive: boolean; }
const EMPTY_FAQ: FaqForm = { question: "", answer: "", category: FAQ_CATEGORIES[0] ?? "Orders", order: "0", isActive: true };

const EMPTY_TICKET: CxTicketCreateInput = {
  subject: "", description: "", orderNumber: "", customerName: "", customerPhone: "", customerEmail: "",
  category: "order", priority: "medium", channel: "phone",
};

function isDone(ticket: CxTicket) {
  return DONE_LABELS.has(ticket.status.label);
}

function isLiveChat(ticket: CxTicket) {
  return ticket.channel === "Chat" && !isDone(ticket);
}

function ticketMatchesTab(ticket: CxTicket, tab: Tab) {
  if (tab === "All") return true;
  if (tab === "Live chat") return isLiveChat(ticket);
  if (tab === "Escalations") return ticket.status.label === "Escalated";
  if (tab === "Resolved") return isDone(ticket);
  return !isDone(ticket);
}

function ticketMatchesQuery(ticket: CxTicket, q: string) {
  if (!q) return true;
  return [ticket.ticketNumber, ticket.customer, ticket.customerPhone, ticket.customerEmail, ticket.order, ticket.issue]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(q);
}

function errMessage(e: unknown) {
  return (e as Error)?.message || "Something went wrong";
}

export function SupportPage() {
  const [tab, setTab] = useState<Tab>("Open tickets");
  const live = tab === "Live chat";
  const { data, isLoading, isError, refetch } = useCxTickets(live);
  const { data: faqs } = useFaqs();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [reply, setReply] = useState("");
  const [internalNote, setInternalNote] = useState(false);
  const pushToast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canReply = can("support", "edit");
  const canRefund = can("support", "refund");

  const replyMutation = useReplyToCxTicket();
  const setStatus = useSetCxTicketStatus();
  const assign = useAssignCxAgent();
  const escalate = useEscalateCxTicket();
  const refund = useRefundCxTicket();
  const createTicket = useCreateCxTicket();
  const setPriority = useSetCxTicketPriority();
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignAgentId, setAssignAgentId] = useState("");
  const { data: agents = [] } = useSupportAgents(assignOpen);

  const [ticketFormOpen, setTicketFormOpen] = useState(false);
  const [ticketForm, setTicketForm] = useState<CxTicketCreateInput>(EMPTY_TICKET);
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escalateTo, setEscalateTo] = useState("admin");
  const [escalateReason, setEscalateReason] = useState("");
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundMethod, setRefundMethod] = useState<"original_payment" | "wallet">("original_payment");
  const [refundReason, setRefundReason] = useState("");

  const [faqFormOpen, setFaqFormOpen] = useState(false);
  const [faqEditTarget, setFaqEditTarget] = useState<FaqItem | null>(null);
  const [faqDeleteTarget, setFaqDeleteTarget] = useState<FaqItem | null>(null);
  const [faqForm, setFaqForm] = useState<FaqForm>(EMPTY_FAQ);
  const createFaq = useCreateFaq();
  const updateFaq = useUpdateFaq(faqEditTarget?.id ?? "");
  const deleteFaq = useDeleteFaq();

  const tickets = useMemo(() => data?.tickets ?? [], [data]);
  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => tickets.filter((t) => ticketMatchesTab(t, tab) && ticketMatchesQuery(t, q)),
    [tickets, tab, q]
  );
  const activeId = selectedId && filtered.some((t) => t.id === selectedId) ? selectedId : filtered[0]?.id;
  const { data: detail } = useCxTicket(tab === "FAQs" ? undefined : activeId, live);
  const liveCount = useMemo(() => tickets.filter(isLiveChat).length, [tickets]);
  const listRow = tickets.find((t) => t.id === activeId);
  const selected = detail && detail.id === activeId ? detail : listRow;

  useEffect(() => {
    setReply("");
    setInternalNote(false);
  }, [activeId]);

  function openFaqCreate() { setFaqEditTarget(null); setFaqForm(EMPTY_FAQ); setFaqFormOpen(true); }
  function openFaqEdit(f: FaqItem) {
    setFaqEditTarget(f);
    setFaqForm({ question: f.question, answer: f.answer, category: f.category, order: String(f.order), isActive: f.isActive });
    setFaqFormOpen(true);
  }
  function submitFaq() {
    const input: FaqInput = { question: faqForm.question.trim(), answer: faqForm.answer.trim(), category: faqForm.category, order: Number(faqForm.order), isActive: faqForm.isActive };
    if (!input.question || !input.answer) { pushToast("Question and answer are required", "error"); return; }
    const m = faqEditTarget ? updateFaq : createFaq;
    m.mutate(input, { onSuccess: () => { pushToast(faqEditTarget ? "FAQ updated" : "FAQ created", "success"); setFaqFormOpen(false); }, onError: (e) => pushToast(errMessage(e), "error") });
  }
  function deleteFaqConfirm() {
    if (!faqDeleteTarget) return;
    deleteFaq.mutate(faqDeleteTarget.id, { onSuccess: () => { pushToast("FAQ deleted", "success"); setFaqDeleteTarget(null); }, onError: (e) => pushToast(errMessage(e), "error") });
  }

  if (isLoading) return <CardSkeleton />;
  if (isError || !data) return <ErrorState message="Couldn't load tickets." onRetry={() => refetch()} />;

  const label = selected?.ticketNumber || selected?.id;
  const order = selected?.linkedOrder;
  const refundableAmount = order ? Math.max(0, order.totalBill - order.refundAmount) : 0;
  const activeRefund = selected?.refund && ["pending", "approved", "processed", "escalated"].includes(selected.refund.status) ? selected.refund : null;
  const refundBlockedReason = !order
    ? "Ticket is not linked to an order"
    : order.paymentStatus !== "paid"
      ? `Order payment is ${order.paymentStatus}`
      : activeRefund
        ? `Refund already ${activeRefund.status}`
        : refundableAmount <= 0
          ? "Nothing left to refund"
          : "";

  function sendReply() {
    if (!selected || !reply.trim()) return;
    replyMutation.mutate(
      { id: selected.id, text: reply.trim(), internal: internalNote },
      {
        onSuccess: () => { setReply(""); pushToast(internalNote ? "Internal note added" : "Reply sent", "success"); },
        onError: (e) => pushToast(errMessage(e), "error"),
      }
    );
  }

  function changeStatus(statusLabel: string, tone: Tone) {
    if (!selected) return;
    const id = selected.id;
    setStatus.mutate(
      { id, status: { label: statusLabel, tone } },
      {
        onSuccess: () => {
          pushToast(`${label} marked ${statusLabel}`, "success");
          const nowDone = DONE_LABELS.has(statusLabel);
          if (nowDone && tab !== "Resolved" && tab !== "All") setTab("Resolved");
          if (!nowDone && tab === "Resolved") setTab("Open tickets");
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

  function changePriority(priority: string) {
    if (!selected || priority === selected.priority) return;
    setPriority.mutate(
      { id: selected.id, priority },
      { onSuccess: () => pushToast(`${label} priority set to ${priority}`, "success"), onError: (e) => pushToast(errMessage(e), "error") }
    );
  }

  function submitEscalation() {
    if (!selected) return;
    escalate.mutate(
      { id: selected.id, escalateTo, reason: escalateReason.trim() || undefined },
      {
        onSuccess: () => { pushToast(`${label} escalated`, "success"); setEscalateOpen(false); setEscalateReason(""); },
        onError: (e) => pushToast(errMessage(e), "error"),
      }
    );
  }

  function openRefund() {
    setRefundAmount(String(refundableAmount));
    setRefundMethod("original_payment");
    setRefundReason(selected?.issue ?? "");
    setRefundOpen(true);
  }

  function submitRefund() {
    if (!selected) return;
    const amount = Number(refundAmount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > refundableAmount) {
      pushToast(`Enter an amount between ₹1 and ₹${refundableAmount}`, "error");
      return;
    }
    refund.mutate(
      { id: selected.id, input: { amount, refundMethod, reason: refundReason.trim() || undefined } },
      {
        onSuccess: () => { pushToast("Refund request created — approve it in Returns & Refunds", "success"); setRefundOpen(false); },
        onError: (e) => pushToast(errMessage(e), "error"),
      }
    );
  }

  function submitTicket() {
    const input: CxTicketCreateInput = Object.fromEntries(
      Object.entries(ticketForm).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]).filter(([, v]) => v !== "")
    ) as unknown as CxTicketCreateInput;
    if (!input.subject) { pushToast("Subject is required", "error"); return; }
    if (!input.orderNumber && !input.customerName && !input.customerPhone && !input.customerEmail) {
      pushToast("Enter an order number or customer details", "error");
      return;
    }
    createTicket.mutate(input, {
      onSuccess: (t) => {
        pushToast(`Ticket ${t.ticketNumber || ""} created`, "success");
        setTicketFormOpen(false);
        setTicketForm(EMPTY_TICKET);
        setTab("Open tickets");
        setSelectedId(t.id);
      },
      onError: (e) => pushToast(errMessage(e), "error"),
    });
  }

  const counts = data.counts;
  const busy = setStatus.isPending || assign.isPending || escalate.isPending || setPriority.isPending;

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="support" />

      <KpiStrip
        moduleId="support"
        kpis={[
          { value: String(counts.total), label: "Tickets" },
          { value: String(counts.open), label: "Open" },
          { value: String(counts.in_progress + counts.waiting_for_customer), label: "In progress" },
          { value: String(counts.escalated), label: "Escalated" },
          { value: String(counts.resolved + counts.closed), label: "Resolved" },
          { value: String((faqs ?? []).length), label: "FAQs" },
        ]}
      />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
            {t === "Live chat" && liveCount > 0 ? <span className={styles.liveCount}>{liveCount}</span> : null}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        {tab !== "FAQs" ? (
          <input
            className={styles.search}
            placeholder="Search ticket, customer, phone, order…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        ) : null}
        {can("support", "create") ? (
          <Button variant="primary" size="sm" onClick={() => setTicketFormOpen(true)}>
            + New ticket
          </Button>
        ) : null}
      </div>

      {tab === "FAQs" ? (
        <div className={styles.faqSection}>
          <div className={styles.faqHeader}>
            <span className={styles.faqCount}>{(faqs ?? []).length} FAQs</span>
            {can("support", "create") ? (
              <Button variant="primary" size="sm" onClick={openFaqCreate}>
                <Plus size={13} /> Add FAQ
              </Button>
            ) : null}
          </div>
          {(faqs ?? []).length === 0 ? (
            <EmptyState title="No FAQs yet" description="Add frequently asked questions for your customers." />
          ) : (
            <Card className={styles.faqTableCard}>
              <table className={styles.faqTable}>
                <thead>
                  <tr>
                    <th>Question</th>
                    <th>Category</th>
                    <th>Order</th>
                    <th>Helpful</th>
                    <th>Status</th>
                    {canReply ? <th /> : null}
                  </tr>
                </thead>
                <tbody>
                  {(faqs ?? []).map((f) => (
                    <tr key={f.id}>
                      <td className={styles.faqQuestion}>{f.question}</td>
                      <td>{f.category || "—"}</td>
                      <td>{f.order}</td>
                      <td className={styles.faqVotes}>
                        <span className={styles.voteUp}>+{f.helpfulCount}</span>
                        <span className={styles.voteDn}>-{f.notHelpfulCount}</span>
                      </td>
                      <td><Badge label={f.isActive ? "Active" : "Hidden"} tone={f.isActive ? "green" : "grey"} /></td>
                      {canReply ? (
                        <td className={styles.faqActions}>
                          <button type="button" className={styles.faqIconBtn} onClick={() => openFaqEdit(f)}><Pencil size={13} /></button>
                          {can("support", "delete") ? (
                            <button type="button" className={styles.faqIconBtn} data-danger onClick={() => setFaqDeleteTarget(f)}><Trash2 size={13} /></button>
                          ) : null}
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}

          <Dialog
            open={faqFormOpen}
            onOpenChange={setFaqFormOpen}
            title={faqEditTarget ? "Edit FAQ" : "Add FAQ"}
            footer={
              <div className={styles.faqDialogFooter}>
                <Button variant="ghost" size="sm" onClick={() => setFaqFormOpen(false)}>Cancel</Button>
                <Button variant="primary" size="sm" isLoading={createFaq.isPending || updateFaq.isPending} onClick={submitFaq}>
                  {faqEditTarget ? "Save" : "Create"}
                </Button>
              </div>
            }
          >
            <div className={styles.faqForm}>
              <label className={styles.faqLabel}>
                Question <span className={styles.faqReq}>*</span>
                <input className={styles.faqInput} value={faqForm.question} onChange={(e) => setFaqForm((f) => ({ ...f, question: e.target.value }))} placeholder="What is…" />
              </label>
              <label className={styles.faqLabel}>
                Answer <span className={styles.faqReq}>*</span>
                <textarea className={styles.faqInput} rows={4} value={faqForm.answer} onChange={(e) => setFaqForm((f) => ({ ...f, answer: e.target.value }))} placeholder="The answer…" />
              </label>
              <label className={styles.faqLabel}>
                Category
                <select className={styles.faqInput} value={faqForm.category} onChange={(e) => setFaqForm((f) => ({ ...f, category: e.target.value }))}>
                  {FAQ_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className={styles.faqLabel}>
                Display order
                <input className={styles.faqInput} type="number" value={faqForm.order} onChange={(e) => setFaqForm((f) => ({ ...f, order: e.target.value }))} min="0" />
              </label>
              <label className={styles.faqCheckLabel}>
                <input type="checkbox" checked={faqForm.isActive} onChange={(e) => setFaqForm((f) => ({ ...f, isActive: e.target.checked }))} />
                Active (visible to customers)
              </label>
            </div>
          </Dialog>

          <Dialog
            open={!!faqDeleteTarget}
            onOpenChange={(open) => { if (!open) setFaqDeleteTarget(null); }}
            title="Delete FAQ"
            description={`Delete "${faqDeleteTarget?.question}"? This cannot be undone.`}
            footer={
              <div className={styles.faqDialogFooter}>
                <Button variant="ghost" size="sm" onClick={() => setFaqDeleteTarget(null)}>Cancel</Button>
                <Button variant="danger" size="sm" isLoading={deleteFaq.isPending} onClick={deleteFaqConfirm}>Delete</Button>
              </div>
            }
          >
            <div />
          </Dialog>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={q ? "No tickets match your search" : live ? "No customers are chatting right now" : `No tickets in "${tab}"`}
          description={live && !q ? "Chats started from the customer app appear here and refresh every few seconds." : undefined}
        />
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
                  <span className={styles.queueId}>{t.ticketNumber || t.id}</span>
                  <Badge label={t.status.label} tone={t.status.tone} />
                </div>
                <div className={styles.queuePerson}>{t.customer}</div>
                <div className={styles.queueIssue}>{t.issue}</div>
                <div className={styles.queueMeta}>
                  {t.order} · {t.channel} · {t.age}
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
                    {label} · {selected.customer}
                    {selected.customerPhone ? ` · ${selected.customerPhone}` : ""}
                    {selected.customerEmail ? ` · ${selected.customerEmail}` : ""}
                  </div>
                </div>
                <div className={styles.headerBadges}>
                  {canReply && !isDone(selected) ? (
                    <select
                      className={styles.prioritySelect}
                      aria-label="Priority"
                      value={selected.priority ?? "medium"}
                      disabled={busy}
                      onChange={(e) => changePriority(e.target.value)}
                    >
                      {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  ) : selected.priority ? (
                    <Badge label={selected.priority} tone={PRIORITY_TONE[selected.priority] ?? "grey"} />
                  ) : null}
                  <Badge label={selected.status.label} tone={selected.status.tone} />
                </div>
              </div>

              <div className={styles.detailFields}>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Order</span>
                  <span className={styles.fieldValue}>{selected.order}</span>
                </div>
                {order ? (
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Order total</span>
                    <span className={styles.fieldValue}>₹{order.totalBill.toLocaleString("en-IN")} · {order.paymentStatus}</span>
                  </div>
                ) : null}
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Category</span>
                  <span className={styles.fieldValue}>{selected.category || "—"}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Channel</span>
                  <span className={styles.fieldValue}>{selected.channel}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Agent</span>
                  <span className={styles.fieldValue}>{selected.agent}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Age</span>
                  <span className={styles.fieldValue}>{selected.age}</span>
                </div>
                {selected.escalatedTo ? (
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Escalated to</span>
                    <span className={styles.fieldValue}>{selected.escalatedTo}</span>
                  </div>
                ) : null}
                {selected.refund ? (
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Refund</span>
                    <span className={styles.fieldValue}>₹{selected.refund.amount.toLocaleString("en-IN")} · {selected.refund.status}</span>
                  </div>
                ) : null}
              </div>

              <div className={styles.thread}>
                {selected.thread.length === 0 ? (
                  <div className={styles.emptyThread}>No messages yet.</div>
                ) : (
                  selected.thread.map((m, i) => (
                    <div key={i} className={styles.message} data-internal={m.internal}>
                      <div className={styles.messageHead}>
                        <span className={styles.messageFrom}>{m.from}{m.internal ? " · internal" : ""}</span>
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
                      placeholder={internalNote ? "Internal note (not visible to customer)" : `Reply to ${selected.customer}`}
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      onKeyDown={(e) => {
                        if (live && e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          sendReply();
                        }
                      }}
                      rows={2}
                    />
                    <Button size="sm" variant="primary" onClick={sendReply} isLoading={replyMutation.isPending} disabled={!reply.trim()}>
                      <Send size={13} /> {internalNote ? "Add note" : "Reply"}
                    </Button>
                  </div>
                  <label className={styles.internalToggle}>
                    <input type="checkbox" checked={internalNote} onChange={(e) => setInternalNote(e.target.checked)} />
                    Internal note
                  </label>
                </>
              ) : null}

              {canReply ? (
                <div className={styles.actionsRow}>
                  {can("support", "assign") ? (
                    <>
                      <Button size="sm" onClick={assignToMe} disabled={busy}>Assign to me</Button>
                      <Button size="sm" onClick={() => setAssignOpen(true)} disabled={busy}>Assign agent</Button>
                    </>
                  ) : null}
                  {!isDone(selected) ? (
                    <>
                      <Button size="sm" onClick={() => setEscalateOpen(true)} disabled={busy}>Escalate</Button>
                      {selected.status.label !== "Waiting on customer" ? (
                        <Button size="sm" onClick={() => changeStatus("Waiting on customer", "amber")} disabled={busy}>Waiting on customer</Button>
                      ) : null}
                    </>
                  ) : null}
                  {canRefund ? (
                    <Button size="sm" onClick={openRefund} disabled={!!refundBlockedReason || busy} title={refundBlockedReason || undefined}>
                      Issue refund
                    </Button>
                  ) : null}
                  {isDone(selected) ? (
                    <Button size="sm" onClick={() => changeStatus("Open", "amber")} disabled={busy}>Reopen</Button>
                  ) : (
                    <>
                      <Button size="sm" onClick={() => changeStatus("Resolved", "green")} disabled={busy}>Resolve ticket</Button>
                      <Button size="sm" onClick={() => changeStatus("Closed", "grey")} disabled={busy}>Close ticket</Button>
                    </>
                  )}
                </div>
              ) : null}
              {canReply && canRefund && refundBlockedReason ? (
                <div className={styles.actionHint}>Refund unavailable: {refundBlockedReason}</div>
              ) : null}
            </Card>
          ) : null}

          {selected ? (
            <Card className={styles.activityCard}>
              <div className={styles.activityTitle}>Recent activity</div>
              <div className={styles.activityList}>
                {(selected.activity ?? []).length === 0 ? (
                  <div className={styles.activityMeta}>No activity has been recorded for this ticket.</div>
                ) : (
                  [...(selected.activity ?? [])].reverse().map((a, i) => (
                    <div key={i} className={styles.activityRow}>
                      <span className={styles.activityDot} />
                      <div>
                        <div className={styles.activityEvent}>{a.text}</div>
                        <div className={styles.activityMeta}>{a.from} · {a.time}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          ) : null}
        </div>
      )}

      <Dialog
        open={ticketFormOpen}
        onOpenChange={setTicketFormOpen}
        title="New ticket"
        description="Link an order to auto-fill the customer, or enter the customer details."
        footer={
          <div className={styles.faqDialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setTicketFormOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={createTicket.isPending} onClick={submitTicket}>Create</Button>
          </div>
        }
      >
        <div className={styles.faqForm}>
          <label className={styles.faqLabel}>
            Subject <span className={styles.faqReq}>*</span>
            <input className={styles.faqInput} value={ticketForm.subject} onChange={(e) => setTicketForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Item missing from order" />
          </label>
          <label className={styles.faqLabel}>
            Order number
            <input className={styles.faqInput} value={ticketForm.orderNumber} onChange={(e) => setTicketForm((f) => ({ ...f, orderNumber: e.target.value }))} placeholder="ORD-…" />
          </label>
          <div className={styles.formRow}>
            <label className={styles.faqLabel}>
              Customer name
              <input className={styles.faqInput} value={ticketForm.customerName} onChange={(e) => setTicketForm((f) => ({ ...f, customerName: e.target.value }))} />
            </label>
            <label className={styles.faqLabel}>
              Phone
              <input className={styles.faqInput} value={ticketForm.customerPhone} onChange={(e) => setTicketForm((f) => ({ ...f, customerPhone: e.target.value }))} />
            </label>
          </div>
          <label className={styles.faqLabel}>
            Email
            <input className={styles.faqInput} type="email" value={ticketForm.customerEmail} onChange={(e) => setTicketForm((f) => ({ ...f, customerEmail: e.target.value }))} />
          </label>
          <div className={styles.formRow}>
            <label className={styles.faqLabel}>
              Category
              <select className={styles.faqInput} value={ticketForm.category} onChange={(e) => setTicketForm((f) => ({ ...f, category: e.target.value }))}>
                {TICKET_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className={styles.faqLabel}>
              Priority
              <select className={styles.faqInput} value={ticketForm.priority} onChange={(e) => setTicketForm((f) => ({ ...f, priority: e.target.value }))}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className={styles.faqLabel}>
              Channel
              <select className={styles.faqInput} value={ticketForm.channel} onChange={(e) => setTicketForm((f) => ({ ...f, channel: e.target.value }))}>
                {CHANNELS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
          </div>
          <label className={styles.faqLabel}>
            Description
            <textarea className={styles.faqInput} rows={3} value={ticketForm.description} onChange={(e) => setTicketForm((f) => ({ ...f, description: e.target.value }))} />
          </label>
        </div>
      </Dialog>

      <Dialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        title={`Assign ${label ?? ""}`}
        description="The agent gets an email and the ticket shows in their queue."
        footer={
          <div className={styles.faqDialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setAssignOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={assign.isPending} onClick={submitAssign} disabled={!assignAgentId}>Assign</Button>
          </div>
        }
      >
        <div className={styles.faqForm}>
          <label className={styles.faqLabel}>
            Agent
            <select className={styles.faqInput} value={assignAgentId} onChange={(e) => setAssignAgentId(e.target.value)}>
              <option value="">Choose an agent…</option>
              {agents.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.email}</option>)}
            </select>
          </label>
        </div>
      </Dialog>

      <Dialog
        open={escalateOpen}
        onOpenChange={setEscalateOpen}
        title={`Escalate ${label ?? ""}`}
        footer={
          <div className={styles.faqDialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setEscalateOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" isLoading={escalate.isPending} onClick={submitEscalation}>Escalate</Button>
          </div>
        }
      >
        <div className={styles.faqForm}>
          <label className={styles.faqLabel}>
            Escalate to
            <select className={styles.faqInput} value={escalateTo} onChange={(e) => setEscalateTo(e.target.value)}>
              {ESCALATION_TARGETS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </label>
          <label className={styles.faqLabel}>
            Reason
            <textarea className={styles.faqInput} rows={3} value={escalateReason} onChange={(e) => setEscalateReason(e.target.value)} placeholder="Why does this need escalation?" />
          </label>
        </div>
      </Dialog>

      <Dialog
        open={refundOpen}
        onOpenChange={setRefundOpen}
        title={`Refund for ${order?.orderNumber ?? ""}`}
        description={`Up to ₹${refundableAmount.toLocaleString("en-IN")} can be refunded. The request goes to Returns & Refunds for approval.`}
        footer={
          <div className={styles.faqDialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setRefundOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={refund.isPending} onClick={submitRefund}>Create refund request</Button>
          </div>
        }
      >
        <div className={styles.faqForm}>
          <label className={styles.faqLabel}>
            Amount (₹)
            <input className={styles.faqInput} type="number" min="1" max={refundableAmount} value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} />
          </label>
          <label className={styles.faqLabel}>
            Refund to
            <select className={styles.faqInput} value={refundMethod} onChange={(e) => setRefundMethod(e.target.value as "original_payment" | "wallet")}>
              <option value="original_payment">Original payment method</option>
              <option value="wallet">Selorg Wallet</option>
            </select>
          </label>
          <label className={styles.faqLabel}>
            Reason
            <textarea className={styles.faqInput} rows={3} value={refundReason} onChange={(e) => setRefundReason(e.target.value)} />
          </label>
        </div>
      </Dialog>
    </div>
  );
}
