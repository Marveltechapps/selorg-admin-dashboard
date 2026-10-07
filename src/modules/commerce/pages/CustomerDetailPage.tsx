import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Pencil, StickyNote, Wallet } from "lucide-react";
import { api } from "@/lib/apiClient";
import {
  useAddCustomerNote, useCreditWallet, useCustomer, useCustomerNotes, useCustomerWalletTransactions, useSetCustomerStatus,
  useUpdateCustomerProfile,
} from "@/modules/commerce/hooks/useCustomers";
import {
  blockReasonSchema, customerNoteSchema, customerProfileSchema, walletCreditSchema,
  type CustomerNoteValues, type CustomerProfileValues, type WalletCreditValues,
} from "@/modules/commerce/customerSchemas";
import { useCreateCxTicket } from "@/modules/commerce/hooks/useCxTickets";
import { CustomerOrdersView, type CustomerOrder } from "@/modules/commerce/components/CustomerOrdersView";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { Tone } from "@/types/common";
import styles from "./CustomerDetailPage.module.css";

interface Address {
  _id: string;
  label?: string;
  line1?: string;
  line2?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode?: string;
  isDefault?: boolean;
}

interface Ticket {
  _id: string;
  ticketNumber?: string;
  subject?: string;
  status?: string;
  priority?: string;
  createdAt?: string;
}

interface Refund {
  _id: string;
  orderNumber?: string;
  amount?: number;
  status?: string;
  refundMethod?: string;
  requestedAt?: string;
}

interface Risk {
  riskLevel: "low" | "medium" | "high";
  refunds: number;
  cancelled: number;
  orders: number;
}

const ORDER_TONE: Record<string, Tone> = {
  delivered: "green", cancelled: "red", pending: "amber", confirmed: "blue",
  "getting-packed": "blue", "on-the-way": "blue", arrived: "blue",
};
const PAYMENT_TONE: Record<string, Tone> = { paid: "green", cod_pending: "amber", pending: "amber", failed: "red" };
const TICKET_TONE: Record<string, Tone> = { open: "amber", in_progress: "blue", waiting_for_customer: "amber", resolved: "green", closed: "grey" };
const REFUND_TONE: Record<string, Tone> = { pending: "amber", approved: "blue", processed: "blue", completed: "green", rejected: "red", escalated: "red" };
const RISK_TONE: Record<Risk["riskLevel"], Tone> = { low: "green", medium: "amber", high: "red" };

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
}

function humanize(value?: string): string {
  return (value ?? "—").replace(/[_-]/g, " ");
}

function useCustomerList<T>(customerId: string | undefined, path: string) {
  return useQuery({
    queryKey: ["customer-detail", path, customerId],
    enabled: Boolean(customerId),
    queryFn: async () => {
      const res = await api.get<T[]>(`/api/v1/admin/customers/${customerId}/${path}`);
      return Array.isArray(res) ? res : [];
    },
  });
}

export function CustomerDetailPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canEdit = can("customers", "edit");
  const canCreate = can("customers", "create");

  const { data: customer, isLoading, isError, error, refetch } = useCustomer(customerId);
  const orders = useCustomerList<CustomerOrder>(customerId, "orders");
  const addresses = useCustomerList<Address>(customerId, "addresses");
  const tickets = useCustomerList<Ticket>(customerId, "tickets");
  const refunds = useCustomerList<Refund>(customerId, "refunds");
  const risk = useQuery({
    queryKey: ["customer-detail", "risk", customerId],
    enabled: Boolean(customerId),
    queryFn: () => api.get<Risk>(`/api/v1/admin/customers/${customerId}/risk`),
  });

  const notes = useCustomerNotes(customerId);
  const walletTxns = useCustomerWalletTransactions(customerId);

  const creditWallet = useCreditWallet();
  const setStatus = useSetCustomerStatus();
  const updateProfile = useUpdateCustomerProfile();
  const addNote = useAddCustomerNote();
  const createTicket = useCreateCxTicket();

  const [ordersView, setOrdersView] = useState(false);
  const [creditOpen, setCreditOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [blockConfirmOpen, setBlockConfirmOpen] = useState(false);
  const [blockReason, setBlockReason] = useState("");
  const [blockReasonError, setBlockReasonError] = useState<string | undefined>();
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketOrder, setTicketOrder] = useState("");
  const [ticketDescription, setTicketDescription] = useState("");

  const creditForm = useForm<WalletCreditValues>({ resolver: zodResolver(walletCreditSchema), defaultValues: { amount: "", reason: "" } });
  const profileForm = useForm<CustomerProfileValues>({ resolver: zodResolver(customerProfileSchema), defaultValues: { name: "", email: "", phoneNumber: "" } });
  const noteForm = useForm<CustomerNoteValues>({ resolver: zodResolver(customerNoteSchema), defaultValues: { note: "" } });

  if (isLoading) return <CardSkeleton />;
  if (isError || !customer) {
    return (
      <div className={styles.wrap}>
        <Button size="sm" variant="ghost" onClick={() => navigate("/customers")}>
          <ArrowLeft size={14} /> Back to customers
        </Button>
        <ErrorState message={(error as Error)?.message || "Customer not found."} onRetry={() => refetch()} />
      </div>
    );
  }

  if (ordersView) {
    return <CustomerOrdersView customer={customer} onBack={() => setOrdersView(false)} />;
  }

  const isBlocked = customer.status.label === "Blocked";

  function openCredit() {
    creditForm.reset({ amount: "", reason: "" });
    setCreditOpen(true);
  }

  function submitCredit(values: WalletCreditValues) {
    if (creditWallet.isPending) return;
    const value = Number(values.amount);
    creditWallet.mutate(
      { id: customer!.id, amount: value, reason: values.reason.trim() },
      {
        onSuccess: () => {
          pushToast(`Credited ${formatRupees(value)} to ${customer!.name || "the customer"}'s wallet`, "success");
          setCreditOpen(false);
        },
        onError: (e) => pushToast((e as Error).message || "Couldn't credit wallet", "error"),
      }
    );
  }

  function openEdit() {
    profileForm.reset({ name: customer!.name ?? "", email: customer!.email ?? "", phoneNumber: customer!.phone ?? "" });
    setEditOpen(true);
  }

  function submitEdit(values: CustomerProfileValues) {
    if (updateProfile.isPending) return;
    const input: { name?: string; email?: string; phoneNumber?: string } = {};
    if (values.name !== (customer!.name ?? "")) input.name = values.name;
    if (values.email !== (customer!.email ?? "")) input.email = values.email;
    if (values.phoneNumber && values.phoneNumber !== (customer!.phone ?? "")) input.phoneNumber = values.phoneNumber;
    if (!Object.keys(input).length) {
      pushToast("No changes to save", "info");
      return;
    }
    updateProfile.mutate(
      { id: customer!.id, input },
      {
        onSuccess: () => {
          pushToast("Customer updated", "success");
          setEditOpen(false);
        },
        onError: (e) => {
          const message = (e as Error).message || "Couldn't update customer";
          if (/email/i.test(message)) profileForm.setError("email", { message });
          else if (/phone/i.test(message)) profileForm.setError("phoneNumber", { message });
          else pushToast(message, "error");
        },
      }
    );
  }

  function openNote() {
    noteForm.reset({ note: "" });
    setNoteOpen(true);
  }

  function submitNote(values: CustomerNoteValues) {
    if (addNote.isPending) return;
    addNote.mutate(
      { id: customer!.id, note: values.note.trim() },
      {
        onSuccess: () => {
          pushToast("Note added", "success");
          setNoteOpen(false);
        },
        onError: (e) => pushToast((e as Error).message || "Couldn't add note", "error"),
      }
    );
  }

  function openBlockConfirm() {
    setBlockReason("");
    setBlockReasonError(undefined);
    setBlockConfirmOpen(true);
  }

  function toggleBlock() {
    let reason: string | undefined;
    if (!isBlocked) {
      const parsed = blockReasonSchema.safeParse({ reason: blockReason });
      if (!parsed.success) {
        setBlockReasonError(parsed.error.issues[0]?.message);
        return;
      }
      reason = parsed.data.reason;
    }
    const next = isBlocked ? { label: "Active", tone: "green" as Tone } : { label: "Blocked", tone: "red" as Tone };
    setStatus.mutate(
      { id: customer!.id, status: next, reason },
      {
        onSuccess: () => {
          pushToast(`${customer!.name || "Customer"} ${isBlocked ? "unblocked" : "blocked"}`, "success");
          setBlockConfirmOpen(false);
          risk.refetch();
        },
        onError: (e) => pushToast((e as Error).message, "error"),
      }
    );
  }

  function submitTicket() {
    if (!ticketSubject.trim()) { pushToast("Subject is required", "error"); return; }
    createTicket.mutate(
      {
        subject: ticketSubject.trim(),
        description: ticketDescription.trim() || undefined,
        orderNumber: ticketOrder || undefined,
        customerName: customer!.name,
        customerPhone: customer!.phone || undefined,
        customerEmail: customer!.email || undefined,
        channel: "phone",
      },
      {
        onSuccess: (t) => {
          pushToast(`Ticket ${t.ticketNumber || ""} created`, "success");
          setTicketOpen(false);
          setTicketSubject("");
          setTicketOrder("");
          setTicketDescription("");
          tickets.refetch();
        },
        onError: (e) => pushToast((e as Error).message, "error"),
      }
    );
  }

  const recentOrders = (orders.data ?? []).slice(0, 8);

  return (
    <div className={styles.wrap}>
      <div className={styles.topBar}>
        <Button size="sm" variant="ghost" onClick={() => navigate("/customers")}>
          <ArrowLeft size={14} /> Back to customers
        </Button>
      </div>

      <Card className={styles.profile}>
        <div className={styles.profileHeader}>
          <div>
            <div className={styles.name}>{customer.name || "Unnamed customer"}</div>
            <div className={styles.meta}>
              {[customer.uniqueId, customer.phone, customer.email].filter(Boolean).join(" · ") || "—"}
            </div>
          </div>
          <div className={styles.badges}>
            {risk.data ? <Badge label={`${risk.data.riskLevel} risk`} tone={RISK_TONE[risk.data.riskLevel]} /> : null}
            <Badge label={customer.status.label} tone={customer.status.tone} />
          </div>
        </div>

        <div className={styles.actions}>
          <Button size="sm" onClick={() => setOrdersView(true)}>View all orders</Button>
          {canEdit ? <Button size="sm" onClick={openEdit}><Pencil size={13} /> Edit customer</Button> : null}
          {canEdit ? (
            <Button size="sm" onClick={openCredit} disabled={isBlocked} title={isBlocked ? "Unblock the customer to credit their wallet" : undefined}>
              <Wallet size={13} /> Add wallet credit
            </Button>
          ) : null}
          {canCreate ? <Button size="sm" onClick={openNote}><StickyNote size={13} /> Add note</Button> : null}
          {canEdit ? <Button size="sm" onClick={() => setTicketOpen(true)}>Raise ticket</Button> : null}
          {canEdit ? (
            <Button size="sm" variant={isBlocked ? "primary" : "danger"} onClick={openBlockConfirm}>
              {isBlocked ? "Unblock customer" : "Block customer"}
            </Button>
          ) : null}
        </div>
      </Card>

      <KpiStrip
        moduleId="customers"
        kpis={[
          { label: "Orders", value: customer.orders },
          { label: "Total spend", value: customer.totalSpend },
          { label: "Wallet balance", value: formatRupees(customer.walletBalance) },
          { label: "Last order", value: customer.lastOrder },
          { label: "Open tickets", value: customer.tickets },
          { label: "Cancelled orders", value: risk.data ? String(risk.data.cancelled) : "—" },
          { label: "Notes", value: notes.data ? String(notes.data.length) : "—" },
        ]}
      />

      <div className={styles.grid}>
        <Card className={styles.sectionWide}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Recent orders</span>
            {(orders.data ?? []).length > recentOrders.length ? (
              <button type="button" className={styles.linkBtn} onClick={() => setOrdersView(true)}>View all</button>
            ) : null}
          </div>
          {orders.isLoading ? <div className={styles.muted}>Loading orders…</div> : null}
          {orders.isError ? <div className={styles.muted}>{(orders.error as Error).message}</div> : null}
          {!orders.isLoading && recentOrders.length === 0 ? <div className={styles.muted}>No orders yet.</div> : null}
          {recentOrders.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className={styles.clickRow} onClick={() => navigate(`/orders/${encodeURIComponent(o.orderNumber || o.id)}`)}>
                    <td className={styles.mono}>{o.orderNumber || o.id}</td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>{(o.items ?? []).reduce((n, it) => n + it.quantity, 0)}</td>
                    <td>{formatRupees(o.totalBill ?? 0)}</td>
                    <td>
                      <Badge label={humanize(o.paymentStatus)} tone={PAYMENT_TONE[o.paymentStatus ?? ""] ?? "grey"} />
                      {o.paymentMethod ? <div className={styles.sub}>{o.paymentMethod}</div> : null}
                    </td>
                    <td><Badge label={humanize(o.status)} tone={ORDER_TONE[o.status ?? ""] ?? "grey"} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Addresses</span>
          </div>
          {addresses.isLoading ? <div className={styles.muted}>Loading…</div> : null}
          {!addresses.isLoading && (addresses.data ?? []).length === 0 ? <div className={styles.muted}>No saved addresses.</div> : null}
          <div className={styles.list}>
            {(addresses.data ?? []).map((a) => (
              <div key={a._id} className={styles.listItem}>
                <div className={styles.itemTitle}>
                  {a.label || "Address"} {a.isDefault ? <Badge label="Default" tone="blue" /> : null}
                </div>
                <div className={styles.sub}>
                  {[a.line1, a.line2, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(", ")}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Support tickets</span>
            <button type="button" className={styles.linkBtn} onClick={() => navigate("/support")}>Open support</button>
          </div>
          {tickets.isLoading ? <div className={styles.muted}>Loading…</div> : null}
          {!tickets.isLoading && (tickets.data ?? []).length === 0 ? <div className={styles.muted}>No tickets.</div> : null}
          <div className={styles.list}>
            {(tickets.data ?? []).map((t) => (
              <div key={t._id} className={styles.listItem}>
                <div className={styles.itemRow}>
                  <span className={styles.itemTitle}>{t.subject || "—"}</span>
                  <Badge label={humanize(t.status)} tone={TICKET_TONE[t.status ?? ""] ?? "grey"} />
                </div>
                <div className={styles.sub}>{t.ticketNumber} · {formatDate(t.createdAt)}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Notes</span>
            {canCreate ? <button type="button" className={styles.linkBtn} onClick={openNote}>Add note</button> : null}
          </div>
          {notes.isLoading ? <div className={styles.muted}>Loading…</div> : null}
          {notes.isError ? <div className={styles.muted}>{(notes.error as Error).message}</div> : null}
          {!notes.isLoading && (notes.data ?? []).length === 0 ? <div className={styles.muted}>No notes yet.</div> : null}
          <div className={styles.list}>
            {(notes.data ?? []).map((n) => (
              <div key={n.id} className={styles.listItem}>
                <div className={styles.noteText}>{n.note}</div>
                <div className={styles.sub}>{n.author} · {formatDate(n.createdAt)}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Wallet activity</span>
          </div>
          {walletTxns.isLoading ? <div className={styles.muted}>Loading…</div> : null}
          {walletTxns.isError ? <div className={styles.muted}>{(walletTxns.error as Error).message}</div> : null}
          {!walletTxns.isLoading && (walletTxns.data ?? []).length === 0 ? <div className={styles.muted}>No wallet transactions.</div> : null}
          <div className={styles.list}>
            {(walletTxns.data ?? []).map((t) => (
              <div key={t.id} className={styles.listItem}>
                <div className={styles.itemRow}>
                  <span className={styles.itemTitle}>{t.description || humanize(t.source)}</span>
                  <span className={t.type === "credit" ? styles.amountIn : styles.amountOut}>
                    {t.type === "credit" ? "+" : "−"}{formatRupees(t.amount)}
                  </span>
                </div>
                <div className={styles.sub}>{humanize(t.source)} · balance {formatRupees(t.balanceAfter)} · {formatDate(t.createdAt)}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Refunds</span>
          </div>
          {refunds.isLoading ? <div className={styles.muted}>Loading…</div> : null}
          {!refunds.isLoading && (refunds.data ?? []).length === 0 ? <div className={styles.muted}>No refunds.</div> : null}
          <div className={styles.list}>
            {(refunds.data ?? []).map((r) => (
              <div key={r._id} className={styles.listItem}>
                <div className={styles.itemRow}>
                  <span className={styles.itemTitle}>{formatRupees(r.amount ?? 0)} · {r.orderNumber || "—"}</span>
                  <Badge label={humanize(r.status)} tone={REFUND_TONE[r.status ?? ""] ?? "grey"} />
                </div>
                <div className={styles.sub}>{humanize(r.refundMethod)} · {formatDate(r.requestedAt)}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Dialog
        open={ticketOpen}
        onOpenChange={setTicketOpen}
        title={`Raise ticket for ${customer.name}`}
        footer={
          <div className={styles.dialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setTicketOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={createTicket.isPending} onClick={submitTicket}>Create ticket</Button>
          </div>
        }
      >
        <div className={styles.form}>
          <label className={styles.formLabel}>
            Subject *
            <input className={styles.formInput} value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder="Item missing from order" />
          </label>
          <label className={styles.formLabel}>
            Related order
            <select className={styles.formInput} value={ticketOrder} onChange={(e) => setTicketOrder(e.target.value)}>
              <option value="">No order</option>
              {(orders.data ?? []).map((o) => (
                <option key={o.id} value={o.orderNumber}>{o.orderNumber} · {formatRupees(o.totalBill ?? 0)}</option>
              ))}
            </select>
          </label>
          <label className={styles.formLabel}>
            Description
            <textarea className={styles.formInput} rows={3} value={ticketDescription} onChange={(e) => setTicketDescription(e.target.value)} />
          </label>
        </div>
      </Dialog>

      <ConfirmDialog
        open={blockConfirmOpen}
        onOpenChange={setBlockConfirmOpen}
        title={`${isBlocked ? "Unblock" : "Block"} ${customer.name || "this customer"}?`}
        description={
          isBlocked
            ? "They can sign in and place orders again."
            : "They are signed out of the app, can't sign in, and can't place orders until unblocked."
        }
        confirmLabel={isBlocked ? "Unblock" : "Block"}
        tone={isBlocked ? "primary" : "danger"}
        isLoading={setStatus.isPending}
        onConfirm={toggleBlock}
      >
        {!isBlocked ? (
          <label className={styles.formLabel}>
            Reason *
            <textarea
              className={styles.formInput}
              rows={3}
              maxLength={300}
              value={blockReason}
              placeholder="e.g. Repeated COD refusals — recorded in the audit log"
              onChange={(e) => { setBlockReason(e.target.value); setBlockReasonError(undefined); }}
            />
            {blockReasonError ? <span className={styles.fieldError}>{blockReasonError}</span> : null}
          </label>
        ) : null}
      </ConfirmDialog>

      <Dialog
        open={creditOpen}
        onOpenChange={setCreditOpen}
        title={`Add wallet credit — ${customer.name || "customer"}`}
        description={`Current balance ${formatRupees(customer.walletBalance)}. Credits are capped at ₹10,000 and recorded with your name.`}
        footer={
          <div className={styles.dialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setCreditOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={creditWallet.isPending} onClick={creditForm.handleSubmit(submitCredit)}>Credit wallet</Button>
          </div>
        }
      >
        <form className={styles.form} onSubmit={creditForm.handleSubmit(submitCredit)} noValidate>
          <FieldLabel>Amount (₹)</FieldLabel>
          <Input inputMode="decimal" placeholder="e.g. 200" error={creditForm.formState.errors.amount?.message} {...creditForm.register("amount")} />
          <FieldLabel>Reason</FieldLabel>
          <Input maxLength={200} placeholder="e.g. Late delivery goodwill" error={creditForm.formState.errors.reason?.message} {...creditForm.register("reason")} />
        </form>
      </Dialog>

      <Dialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit customer"
        footer={
          <div className={styles.dialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={updateProfile.isPending} onClick={profileForm.handleSubmit(submitEdit)}>Save changes</Button>
          </div>
        }
      >
        <form className={styles.form} onSubmit={profileForm.handleSubmit(submitEdit)} noValidate>
          <FieldLabel>Full name</FieldLabel>
          <Input maxLength={80} error={profileForm.formState.errors.name?.message} {...profileForm.register("name")} />
          <FieldLabel>Email</FieldLabel>
          <Input type="email" maxLength={120} error={profileForm.formState.errors.email?.message} {...profileForm.register("email")} />
          <FieldLabel>Mobile number</FieldLabel>
          <Input type="tel" inputMode="numeric" maxLength={10} error={profileForm.formState.errors.phoneNumber?.message} {...profileForm.register("phoneNumber")} />
        </form>
      </Dialog>

      <Dialog
        open={noteOpen}
        onOpenChange={setNoteOpen}
        title="Add note"
        description="Internal only — visible to dashboard staff, never to the customer."
        footer={
          <div className={styles.dialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setNoteOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={addNote.isPending} onClick={noteForm.handleSubmit(submitNote)}>Add note</Button>
          </div>
        }
      >
        <form className={styles.form} onSubmit={noteForm.handleSubmit(submitNote)} noValidate>
          <textarea className={styles.formInput} rows={4} maxLength={1000} placeholder="e.g. Prefers evening delivery slots" {...noteForm.register("note")} />
          {noteForm.formState.errors.note ? <span className={styles.fieldError}>{noteForm.formState.errors.note.message}</span> : null}
        </form>
      </Dialog>
    </div>
  );
}
