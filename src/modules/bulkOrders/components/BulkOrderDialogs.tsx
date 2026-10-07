import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useDirectory } from "@/modules/workforce/hooks/useDirectory";
import { useBulkOrderOptions, useBulkProducts } from "@/modules/bulkOrders/hooks/useBulkOrders";
import { formatInr } from "@/lib/format";
import { BULK_ORDER_STATUSES, BULK_PAYMENT_STATUSES } from "@/types/bulkOrder";
import type {
  BulkOrder,
  BulkOrderStatus,
  BulkPaymentStatus,
  CreateBulkOrderInput,
  UpdateBulkOrderInput,
} from "@/types/bulkOrder";
import styles from "@/components/workspace/RecordModule.module.css";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      {children}
    </label>
  );
}

function ErrorLine({ message }: { message: string }) {
  return message ? (
    <div className={styles.hint} style={{ color: "var(--red-tx)" }} role="alert">
      {message}
    </div>
  ) : null;
}

/* ------------------------------------------------------------------ */

export function UpdateBulkStatusDialog({
  order,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  order: BulkOrder | null;
  onClose: () => void;
  onSubmit: (values: { status: BulkOrderStatus; paymentStatus: BulkPaymentStatus; note: string }) => void;
  isSubmitting?: boolean;
}) {
  const [status, setStatus] = useState<BulkOrderStatus>("Pending");
  const [paymentStatus, setPaymentStatus] = useState<BulkPaymentStatus>("Pending");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setPaymentStatus(order.paymentStatus);
      setNote("");
    }
  }, [order]);

  // Cancelling has its own confirmation, so it isn't offered here.
  const options = BULK_ORDER_STATUSES.filter((s) => s !== "Cancelled" || order?.status === "Cancelled");
  const unchanged = order ? status === order.status && paymentStatus === order.paymentStatus : true;

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(o) => (!o ? onClose() : undefined)}
      title={`Update status — ${order?.id ?? ""}`}
      description="Moving forward records every stage passed on the order timeline. Orders can't move backwards."
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" variant="primary" isLoading={isSubmitting} disabled={unchanged} onClick={() => onSubmit({ status, paymentStatus, note: note.trim() })}>
            Save changes
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.field}>
            <span className={styles.fieldLabel}>Delivery status</span>
            <Select value={status} onValueChange={(v) => setStatus(v as BulkOrderStatus)} options={options.map((s) => ({ value: s, label: s }))} aria-label="Delivery status" />
          </div>
          <div className={styles.field}>
            <span className={styles.fieldLabel}>Payment status</span>
            <Select
              value={paymentStatus}
              onValueChange={(v) => setPaymentStatus(v as BulkPaymentStatus)}
              options={BULK_PAYMENT_STATUSES.map((s) => ({ value: s, label: s }))}
              aria-label="Payment status"
            />
          </div>
        </div>
        <Field label="Note (optional)">
          <textarea className={styles.control} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Shown on the order timeline" />
        </Field>
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */

/**
 * Staff options come from the existing workforce directory (riders / pickers) — the same data
 * the Rider and Picker Directory pages use.
 */
function useStaffOptions(kind: "rider" | "picker") {
  const { data, isLoading } = useDirectory(kind);
  const options = useMemo(() => {
    const names = (data ?? []).map((p) => p.name).filter(Boolean);
    return Array.from(new Set(names)).map((n) => ({ value: n, label: n }));
  }, [data]);
  return { options, isLoading };
}

export function AssignBulkStaffDialog({
  order,
  role,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  order: BulkOrder | null;
  role: "rider" | "picker";
  onClose: () => void;
  onSubmit: (name: string) => void;
  isSubmitting?: boolean;
}) {
  const { options, isLoading: staffLoading } = useStaffOptions(role);
  const [name, setName] = useState("");
  const current = role === "rider" ? order?.rider : order?.picker;

  // Default to the current assignee, else the first option — re-evaluated once the directory loads.
  useEffect(() => {
    setName((prev) => (options.some((o) => o.value === prev) ? prev : current && options.some((o) => o.value === current) ? current : options[0]?.value ?? ""));
  }, [options, current]);

  const label = role === "rider" ? "rider" : "picker";

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(o) => (!o ? onClose() : undefined)}
      title={`${current ? "Reassign" : "Assign"} ${label} — ${order?.id ?? ""}`}
      description={
        role === "rider"
          ? "The rider collects the consignment once the order is ready for delivery."
          : "Assigning a picker to an order in processing starts picking."
      }
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" variant="primary" isLoading={isSubmitting} disabled={!name || name === current} onClick={() => onSubmit(name)}>
            Assign {label}
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>{role === "rider" ? "Rider" : "Picker"}</span>
          <Select value={name} onValueChange={setName} options={options} placeholder={`Select a ${label}`} aria-label={`Select ${label}`} />
        </div>
        {current ? <div className={styles.hint}>Currently assigned: {current}</div> : null}
        {!staffLoading && !options.length ? (
          <div className={styles.hint}>No {label}s in the {label === "rider" ? "Rider" : "Picker"} Directory yet.</div>
        ) : null}
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */

interface Line {
  sku: string;
  qty: string;
}

const MAX_LEAD_DAYS = 60;

function istDay(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
}

interface FormState {
  business: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  storeId: string;
  deliveryDate: string;
  slot: string;
  paymentMethod: string;
  lines: Line[];
}

function initialState(order: BulkOrder | null): FormState {
  if (order) {
    return {
      business: order.business,
      contactName: order.contactName,
      phone: order.phone,
      email: order.email === "—" ? "" : order.email,
      address: order.address,
      storeId: order.storeId ?? "",
      deliveryDate: order.deliveryDay ?? order.deliveryDate.slice(0, 10),
      slot: order.slot,
      paymentMethod: order.paymentMethod,
      lines: order.items.map((i) => ({ sku: i.sku, qty: String(i.qty) })),
    };
  }
  return {
    business: "",
    contactName: "",
    phone: "",
    email: "",
    address: "",
    storeId: "",
    deliveryDate: istDay(1),
    slot: "",
    paymentMethod: "",
    lines: [{ sku: "", qty: "10" }],
  };
}

function validate(f: FormState, editing: boolean): string {
  if (f.business.trim().length < 2) return "Enter the client's business name";
  if (f.contactName.trim().length < 2) return "Enter a contact name";
  if (!editing && !/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10))) return "Enter a 10-digit Indian mobile number";
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) return "Enter a valid email address";
  if (f.address.trim().length < 10) return "Enter the full delivery address (at least 10 characters)";
  if (!f.storeId) return "Choose the fulfilling dark store";
  if (!f.deliveryDate || f.deliveryDate < istDay()) return "Delivery date can't be in the past";
  if (f.deliveryDate > istDay(MAX_LEAD_DAYS)) return `Delivery date must be within ${MAX_LEAD_DAYS} days`;
  if (!f.slot) return "Choose a delivery slot";
  if (!f.paymentMethod) return "Choose a payment method";
  if (f.lines.some((l) => !l.sku)) return "Choose a product on every line";
  if (f.lines.some((l) => !Number.isInteger(Number(l.qty)) || Number(l.qty) < 1)) return "Quantities must be whole numbers of at least 1";
  if (new Set(f.lines.map((l) => l.sku)).size !== f.lines.length) return "Each product can appear only once — combine the quantities";
  return "";
}

/**
 * Create a bulk order, or edit one before picking starts. The store and client phone are fixed
 * once the order exists; stock for every line is held at the chosen store until it ships or is
 * cancelled.
 */
export function BulkOrderFormDialog({
  open,
  order,
  onOpenChange,
  onCreate,
  onUpdate,
  isSubmitting,
}: {
  open: boolean;
  /** When set, the dialog edits this order. */
  order: BulkOrder | null;
  onOpenChange: (open: boolean) => void;
  onCreate: (input: CreateBulkOrderInput) => void;
  onUpdate: (input: UpdateBulkOrderInput) => void;
  isSubmitting?: boolean;
}) {
  const editing = Boolean(order);
  const [form, setForm] = useState<FormState>(() => initialState(order));
  const [error, setError] = useState("");
  const options = useBulkOrderOptions(open);
  const products = useBulkProducts(form.storeId, open);

  useEffect(() => {
    if (open) {
      setForm(initialState(order));
      setError("");
    }
  }, [open, order]);

  useEffect(() => {
    const o = options.data;
    if (!open || editing || !o) return;
    setForm((f) => ({
      ...f,
      storeId: f.storeId || o.stores[0]?.id || "",
      slot: f.slot || o.slots[1] || o.slots[0] || "",
      paymentMethod: f.paymentMethod || o.paymentMethods[0] || "",
    }));
  }, [open, editing, options.data]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const productList = products.data ?? [];
  const bySku = new Map(productList.map((p) => [p.sku, p]));
  /** Units this order already holds count as available when editing it. */
  const heldBySku = new Map((order?.items ?? []).map((i) => [i.sku, i.qty]));
  const availableFor = (sku: string) => {
    const p = bySku.get(sku);
    if (!p || p.available == null) return null;
    return p.available + (order?.stockReserved ? heldBySku.get(sku) ?? 0 : 0);
  };
  const shortLine = form.lines.find((l) => {
    const free = availableFor(l.sku);
    return free != null && Number(l.qty) > free;
  });

  const subtotal = form.lines.reduce((sum, l) => sum + (bySku.get(l.sku)?.unitPrice ?? 0) * (Number(l.qty) || 0), 0);

  function submit() {
    const msg = validate(form, editing) || (shortLine ? `Only ${availableFor(shortLine.sku)} units of ${bySku.get(shortLine.sku)?.product ?? shortLine.sku} are free at this store` : "");
    if (msg) {
      setError(msg);
      return;
    }
    setError("");
    const items = form.lines.map((l) => ({ sku: l.sku, qty: Number(l.qty) }));
    if (!order) {
      onCreate({
        business: form.business.trim(),
        contactName: form.contactName.trim(),
        phone: form.phone.replace(/\D/g, "").slice(-10),
        email: form.email.trim(),
        address: form.address.trim(),
        storeId: form.storeId,
        deliveryDate: form.deliveryDate,
        slot: form.slot,
        paymentMethod: form.paymentMethod,
        items,
      });
      return;
    }
    const before = initialState(order);
    const patch: UpdateBulkOrderInput = { updatedAt: order.updatedAt ?? "" };
    if (form.business.trim() !== before.business) patch.business = form.business.trim();
    if (form.contactName.trim() !== before.contactName) patch.contactName = form.contactName.trim();
    if (form.email.trim() !== before.email) patch.email = form.email.trim();
    if (form.address.trim() !== before.address) patch.address = form.address.trim();
    if (form.deliveryDate !== before.deliveryDate) patch.deliveryDate = form.deliveryDate;
    if (form.slot !== before.slot) patch.slot = form.slot;
    if (form.paymentMethod !== before.paymentMethod) patch.paymentMethod = form.paymentMethod;
    const lineKey = (ls: Line[]) => JSON.stringify(ls.map((l) => [l.sku, Number(l.qty)]));
    if (lineKey(form.lines) !== lineKey(before.lines)) patch.items = items;
    if (Object.keys(patch).length === 1) {
      setError("Nothing has changed");
      return;
    }
    onUpdate(patch);
  }

  const storeOptions = (options.data?.stores ?? []).map((s) => ({ value: s.id, label: `${s.code} · ${s.name}` }));
  if (editing && order && form.storeId && !storeOptions.some((s) => s.value === form.storeId)) {
    storeOptions.push({ value: form.storeId, label: order.store });
  }
  const productOptions = productList.map((p) => ({
    value: p.sku,
    label: `${p.product} · ${formatInr(p.unitPrice)}${availableFor(p.sku) != null ? ` · ${availableFor(p.sku)} free` : ""}`,
  }));
  const addSku = productList.find((p) => !form.lines.some((l) => l.sku === p.sku))?.sku ?? "";

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={order ? `Edit ${order.id}` : "Create bulk order"}
      description={
        order
          ? "Changes are allowed until picking starts. Changing lines re-checks stock at the store."
          : "B2B order for an institutional client. Stock for every line is held at the store until dispatch."
      }
      footer={
        <>
          <span className={styles.filterNote}>Subtotal {formatInr(subtotal)}</span>
          <Button size="sm" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" variant="primary" isLoading={isSubmitting} disabled={options.isLoading} onClick={submit}>
            {order ? "Save changes" : "Create order"}
          </Button>
        </>
      }
    >
      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {options.isError ? <ErrorLine message="Couldn't load stores and slots. Close and try again." /> : null}
        <div className={styles.formRow}>
          <Field label="Customer / business">
            <input className={styles.control} value={form.business} maxLength={100} onChange={(e) => set("business", e.target.value)} placeholder="e.g. Rebel Foods" autoFocus />
          </Field>
          <Field label="Contact name">
            <input className={styles.control} value={form.contactName} maxLength={80} onChange={(e) => set("contactName", e.target.value)} />
          </Field>
        </div>
        <div className={styles.formRow}>
          <Field label="Customer phone">
            <input
              className={styles.control}
              value={form.phone}
              disabled={editing}
              inputMode="tel"
              onChange={(e) => set("phone", e.target.value)}
              placeholder="10-digit mobile of the customer account"
            />
          </Field>
          <Field label="Email">
            <input className={styles.control} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="procurement@client.in" />
          </Field>
        </div>
        <Field label="Delivery address">
          <textarea className={styles.control} value={form.address} maxLength={300} onChange={(e) => set("address", e.target.value)} />
        </Field>
        <div className={styles.formRow}>
          <div className={styles.field}>
            <span className={styles.fieldLabel}>Fulfilling store</span>
            <Select
              value={form.storeId}
              disabled={editing}
              onValueChange={(v) => setForm((f) => ({ ...f, storeId: v, lines: [{ sku: "", qty: f.lines[0]?.qty ?? "10" }] }))}
              options={storeOptions}
              placeholder={options.isLoading ? "Loading stores…" : "Select a store"}
              aria-label="Fulfilling store"
            />
          </div>
          <div className={styles.field}>
            <span className={styles.fieldLabel}>Payment method</span>
            <Select
              value={form.paymentMethod}
              onValueChange={(v) => set("paymentMethod", v)}
              options={(options.data?.paymentMethods ?? []).map((s) => ({ value: s, label: s }))}
              aria-label="Payment method"
            />
          </div>
        </div>
        <div className={styles.formRow}>
          <Field label="Delivery date">
            <input type="date" className={styles.control} value={form.deliveryDate} min={istDay()} max={istDay(MAX_LEAD_DAYS)} onChange={(e) => set("deliveryDate", e.target.value)} />
          </Field>
          <div className={styles.field}>
            <span className={styles.fieldLabel}>Delivery slot</span>
            <Select value={form.slot} onValueChange={(v) => set("slot", v)} options={(options.data?.slots ?? []).map((s) => ({ value: s, label: s }))} aria-label="Delivery slot" />
          </div>
        </div>

        <div className={styles.fieldLabel} style={{ marginBottom: 0 }}>
          Items
        </div>
        {products.isError ? <ErrorLine message="Couldn't load products for this store." /> : null}
        {form.storeId && products.isSuccess && !productList.length ? <div className={styles.hint}>This store doesn't stock any catalogue products yet.</div> : null}
        {form.lines.map((line, i) => {
          const free = availableFor(line.sku);
          return (
            <div key={i} className={styles.lineRow}>
              <Select
                value={line.sku}
                onValueChange={(v) => set("lines", form.lines.map((l, j) => (j === i ? { ...l, sku: v } : l)))}
                options={productOptions}
                placeholder={!form.storeId ? "Choose a store first" : products.isLoading ? "Loading…" : "Select a product"}
                aria-label={`Item ${i + 1} product`}
              />
              <input
                className={styles.control}
                type="number"
                min={1}
                max={free ?? undefined}
                value={line.qty}
                onChange={(e) => set("lines", form.lines.map((l, j) => (j === i ? { ...l, qty: e.target.value } : l)))}
                aria-label={`Item ${i + 1} quantity`}
                aria-invalid={free != null && Number(line.qty) > free}
              />
              <Button type="button" size="sm" variant="ghost" aria-label="Remove item" disabled={form.lines.length === 1} onClick={() => set("lines", form.lines.filter((_, j) => j !== i))}>
                <Trash2 size={13} />
              </Button>
            </div>
          );
        })}
        <Button
          type="button"
          size="sm"
          style={{ alignSelf: "flex-start" }}
          disabled={!addSku || form.lines.length >= 50}
          onClick={() => set("lines", [...form.lines, { sku: addSku, qty: "10" }])}
        >
          + Add item
        </Button>
        <ErrorLine message={error} />
      </form>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */

export function CancelBulkOrderDialog({
  order,
  onClose,
  onConfirm,
  isSubmitting,
}: {
  order: BulkOrder | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isSubmitting?: boolean;
}) {
  const [reason, setReason] = useState("");
  useEffect(() => {
    if (order) setReason("");
  }, [order]);
  const trimmed = reason.trim();
  const valid = trimmed.length >= 5 && trimmed.length <= 300;

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(o) => (!o ? onClose() : undefined)}
      title={`Cancel ${order?.id ?? ""}?`}
      description={`${order?.business ?? "The client"}'s order stops here. Held stock goes back to the store and the customer is notified. This can't be undone.`}
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Keep order
          </Button>
          <Button size="sm" variant="danger" isLoading={isSubmitting} disabled={!valid} onClick={() => onConfirm(trimmed)}>
            Cancel order
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <Field label="Reason (shared with the customer)">
          <textarea className={styles.control} value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Client postponed the event" autoFocus />
        </Field>
        <div className={styles.hint}>{trimmed.length < 5 ? "At least 5 characters" : `${trimmed.length}/300`}</div>
      </div>
    </Dialog>
  );
}
