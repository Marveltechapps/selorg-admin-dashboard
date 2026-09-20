import { useState } from "react";
import { Send, Pencil, Trash2, Plus } from "lucide-react";
import {
  useCxTickets,
  useReplyToCxTicket,
  useSetCxTicketStatus,
  useAssignCxAgent,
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
import { COMMERCE_CONFIGS } from "@/services/workspace/data/commerce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Select } from "@/components/ui/Select";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { CxTicket } from "@/types/commerce";
import styles from "./SupportPage.module.css";

const CONFIG = COMMERCE_CONFIGS.support;
const BASE_TABS = CONFIG?.tabs ?? ["Open tickets", "Escalations", "Resolved"];
const TABS = [...BASE_TABS.filter((t) => t !== "FAQs"), "FAQs"];
const RESOLVED_LABELS = new Set(["Resolved", "Refunded", "Replaced", "Closed"]);
const AGENTS = ["Latha S.", "Arjun P.", "Divya M.", "Nisha R."];

interface FaqForm { question: string; answer: string; category: string; order: string; isActive: boolean; }
const EMPTY_FAQ: FaqForm = { question: "", answer: "", category: FAQ_CATEGORIES[0], order: "0", isActive: true };

const RECENT_ACTIVITY = [
  { title: "Approved transfer TR-2293", meta: "Today 19:14 · Transfers" },
  { title: "Adjusted stock for SEL-2214 (-12)", meta: "Today 18:02 · Inventory" },
];

function isResolved(ticket: CxTicket) {
  return RESOLVED_LABELS.has(ticket.status.label);
}

function ticketMatchesTab(ticket: CxTicket, tab: string) {
  if (tab === "Escalations") return ticket.status.label === "Escalated" || ticket.status.label === "L2";
  if (tab === "Resolved") return isResolved(ticket);
  return !isResolved(ticket); // "Open tickets"
}

export function SupportPage() {
  const { data: tickets, isLoading, isError, refetch } = useCxTickets();
  const { data: faqs } = useFaqs();
  const [tab, setTab] = useState(TABS[0] ?? "Open tickets");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [reply, setReply] = useState("");
  const replyMutation = useReplyToCxTicket();
  const setStatus = useSetCxTicketStatus();
  const assignAgent = useAssignCxAgent();
  const pushToast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canReply = can("support", "edit");
  const canAssign = can("support", "assign") || canReply;

  const [faqFormOpen, setFaqFormOpen] = useState(false);
  const [faqEditTarget, setFaqEditTarget] = useState<FaqItem | null>(null);
  const [faqDeleteTarget, setFaqDeleteTarget] = useState<FaqItem | null>(null);
  const [faqForm, setFaqForm] = useState<FaqForm>(EMPTY_FAQ);
  const createFaq = useCreateFaq();
  const updateFaq = useUpdateFaq(faqEditTarget?.id ?? "");
  const deleteFaq = useDeleteFaq();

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
    m.mutate(input, { onSuccess: () => { pushToast(faqEditTarget ? "FAQ updated" : "FAQ created", "success"); setFaqFormOpen(false); }, onError: (e) => pushToast((e as Error).message, "error") });
  }
  function deleteFaqConfirm() {
    if (!faqDeleteTarget) return;
    deleteFaq.mutate(faqDeleteTarget.id, { onSuccess: () => { pushToast("FAQ deleted", "success"); setFaqDeleteTarget(null); }, onError: (e) => pushToast((e as Error).message, "error") });
  }

  if (isLoading) return <CardSkeleton />;
  if (isError || !tickets) return <ErrorState message="Couldn't load tickets." onRetry={() => refetch()} />;

  const filtered = tickets.filter((t) => ticketMatchesTab(t, tab));
  const selected = tickets.find((t) => t.id === (selectedId ?? filtered[0]?.id));

  function sendReply() {
    if (!selected || !reply.trim()) return;
    replyMutation.mutate(
      { id: selected.id, text: reply },
      { onSuccess: () => setReply(""), onError: () => pushToast("Couldn't send reply", "error") }
    );
  }

  function changeStatus(label: string, tone: "green" | "amber" | "red" | "blue" | "grey") {
    if (!selected) return;
    setStatus.mutate(
      { id: selected.id, status: { label, tone } },
      { onSuccess: () => pushToast(`${selected.id} marked ${label}`, "success") }
    );
  }

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="support" />

      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="support" /> : null}

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        {canReply ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => pushToast("New ticket created", "success")}
          >
            + New ticket
          </Button>
        ) : null}
      </div>

      {tab === "FAQs" ? (
        <div className={styles.faqSection}>
          <div className={styles.faqHeader}>
            <span className={styles.faqCount}>{(faqs ?? []).length} FAQs</span>
            {canReply ? (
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
                          <button type="button" className={styles.faqIconBtn} data-danger onClick={() => setFaqDeleteTarget(f)}><Trash2 size={13} /></button>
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
      ) : tab === "CX analytics" ? (
        <div className={styles.statGrid}>
          {(CONFIG?.rows["CX analytics"] ?? []).map((row, i) => {
            const [label, , , value, delta, , , status] = row;
            const badge = typeof status === "string" ? undefined : status;
            return (
              <Card key={i} className={styles.statCard}>
                <div className={styles.statLabel}>{String(label)}</div>
                <div className={styles.statValue}>{String(value)}</div>
                <div className={styles.statFooter}>
                  <span className={styles.statDelta}>{String(delta)}</span>
                  {badge ? <Badge label={badge.label} tone={badge.tone} /> : null}
                </div>
              </Card>
            );
          })}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title={`No tickets in "${tab}"`} />
      ) : (
        <div className={styles.board}>
          <Card className={styles.queue}>
            {filtered.map((t) => (
              <button
                key={t.id}
                type="button"
                className={styles.queueRow}
                data-selected={t.id === selected?.id}
                onClick={() => setSelectedId(t.id)}
              >
                <div className={styles.queueTop}>
                  <span className={styles.queueId}>{t.id}</span>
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
                    {selected.id} · {selected.customer} · {selected.order}
                  </div>
                </div>
                <Badge label={selected.status.label} tone={selected.status.tone} />
              </div>

              <div className={styles.detailFields}>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Channel</span>
                  <span className={styles.fieldValue}>{selected.channel}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Agent</span>
                  {canAssign ? (
                    <Select
                      value={selected.agent}
                      onValueChange={(v) =>
                        assignAgent.mutate(
                          { id: selected.id, agent: v },
                          { onSuccess: () => pushToast(`Assigned to ${v}`, "success") }
                        )
                      }
                      options={AGENTS.map((a) => ({ value: a, label: a }))}
                    />
                  ) : (
                    <span className={styles.fieldValue}>{selected.agent}</span>
                  )}
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Age</span>
                  <span className={styles.fieldValue}>{selected.age}</span>
                </div>
              </div>

              <div className={styles.thread}>
                {(selected.thread ?? []).length === 0 ? (
                  <div className={styles.emptyThread}>No messages yet.</div>
                ) : (
                  (selected.thread ?? []).map((m, i) => (
                    <div key={i} className={styles.message}>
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
                <div className={styles.composer}>
                  <textarea
                    className={styles.composerInput}
                    placeholder={`Reply to ${selected.customer}`}
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={2}
                  />
                  <Button size="sm" variant="primary" onClick={sendReply} isLoading={replyMutation.isPending}>
                    <Send size={13} /> Reply
                  </Button>
                </div>
              ) : null}

              {canReply ? (
                <div className={styles.actionsRow}>
                  <Button size="sm" onClick={() => changeStatus("Escalated", "red")}>
                    Escalate
                  </Button>
                  {can("support", "refund") ? (
                    <Button size="sm" onClick={() => pushToast(`Refund issued for ${selected.id}`, "success")}>
                      Issue refund
                    </Button>
                  ) : null}
                  <Button size="sm" onClick={() => changeStatus("Resolved", "green")}>
                    Resolve ticket
                  </Button>
                  <Button size="sm" onClick={() => changeStatus("Closed", "grey")}>
                    Close ticket
                  </Button>
                </div>
              ) : null}
            </Card>
          ) : null}

          {selected ? (
            <Card className={styles.activityCard}>
              <div className={styles.activityTitle}>Recent activity</div>
              <div className={styles.activityList}>
                {RECENT_ACTIVITY.map((entry) => (
                  <div key={entry.title} className={styles.activityRow}>
                    <span className={styles.activityDot} />
                    <div>
                      <div className={styles.activityEvent}>{entry.title}</div>
                      <div className={styles.activityMeta}>{entry.meta}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      )}
    </div>
  );
}
