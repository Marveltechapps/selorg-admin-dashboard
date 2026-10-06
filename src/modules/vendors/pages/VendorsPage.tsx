import { useMemo, useState } from "react";
import {
  useApproveVendor,
  useCreateVendor,
  useSetVendorStatus,
  useUpdateVendor,
  useVendors,
} from "@/modules/vendors/hooks/useVendors";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { Tone, WorkspaceRow } from "@/types/common";
import {
  VENDOR_CATEGORIES,
  VENDOR_PAYMENT_TERMS,
  type Vendor,
  type VendorInput,
  type VendorStatus,
} from "@/types/vendor";
import styles from "./VendorsPage.module.css";

const STATUS_META: Record<VendorStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending approval", tone: "blue" },
  active: { label: "Active", tone: "green" },
  on_hold: { label: "On hold", tone: "amber" },
  offboarded: { label: "Offboarded", tone: "grey" },
};

const TABS: Array<{ label: string; status?: VendorStatus }> = [
  { label: "All vendors" },
  { label: "Active", status: "active" },
  { label: "Pending approval", status: "pending" },
  { label: "On hold", status: "on_hold" },
  { label: "Offboarded", status: "offboarded" },
];

const COLUMNS = ["Vendor", "Code", "Category", "Contact", "City", "GSTIN", "Payment terms", "Status"];

const EMPTY_FORM: VendorInput = {
  vendorName: "",
  category: "Fruits & Vegetables",
  contact: { name: "", phone: "", email: "" },
  address: { line1: "", city: "", state: "Tamil Nadu", pincode: "" },
  taxInfo: { gstin: "", pan: "" },
  paymentTerms: "net15",
  leadTimeDays: 2,
};

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN = /^[A-Z]{5}\d{4}[A-Z]$/;

function validateVendor(f: VendorInput): string | null {
  if (f.vendorName.trim().length < 2) return "Vendor name must be at least 2 characters.";
  if (f.contact.name.trim().length < 2) return "Contact name is required.";
  if (!/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(f.contact.phone.trim())) return "Enter a valid 10-digit Indian mobile number.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.contact.email.trim())) return "Enter a valid email.";
  if (f.address.line1.trim().length < 3) return "Address is required.";
  if (f.address.city.trim().length < 2) return "City is required.";
  if (f.address.state.trim().length < 2) return "State is required.";
  if (!/^[1-9]\d{5}$/.test(f.address.pincode.trim())) return "Enter a valid 6-digit pincode.";
  const gstin = f.taxInfo.gstin.trim().toUpperCase();
  const pan = f.taxInfo.pan.trim().toUpperCase();
  if (gstin && !GSTIN.test(gstin)) return "Enter a valid 15-character GSTIN.";
  if (pan && !PAN.test(pan)) return "Enter a valid PAN, e.g. ABCDE1234F.";
  if (gstin && pan && gstin.slice(2, 12) !== pan) return "PAN must match characters 3–12 of the GSTIN.";
  if (!Number.isInteger(f.leadTimeDays) || f.leadTimeDays < 0 || f.leadTimeDays > 60) return "Lead time must be 0–60 days.";
  return null;
}

function normalise(f: VendorInput): VendorInput {
  return {
    ...f,
    vendorName: f.vendorName.trim(),
    contact: { name: f.contact.name.trim(), phone: f.contact.phone.trim(), email: f.contact.email.trim().toLowerCase() },
    address: { line1: f.address.line1.trim(), city: f.address.city.trim(), state: f.address.state.trim(), pincode: f.address.pincode.trim() },
    taxInfo: { gstin: f.taxInfo.gstin.trim().toUpperCase(), pan: f.taxInfo.pan.trim().toUpperCase() },
  };
}

function toForm(v: Vendor): VendorInput {
  return {
    vendorName: v.vendorName,
    category: v.category,
    contact: { ...v.contact },
    address: { ...v.address },
    taxInfo: { ...v.taxInfo },
    paymentTerms: v.paymentTerms,
    leadTimeDays: v.leadTimeDays,
  };
}

function initials(name: string): string {
  return name
    .split(/[\s·]+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const termsLabel = (t: string) => VENDOR_PAYMENT_TERMS.find((p) => p.value === t)?.label ?? t;

function VendorFormDialog({
  vendor,
  onClose,
  onSaved,
}: {
  vendor: Vendor | null;
  onClose: () => void;
  onSaved: (v: Vendor) => void;
}) {
  const create = useCreateVendor();
  const update = useUpdateVendor();
  const pushToast = useUiStore((s) => s.pushToast);
  const [form, setForm] = useState<VendorInput>(vendor ? toForm(vendor) : EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const saving = create.isPending || update.isPending;

  const set = <K extends keyof VendorInput>(key: K, value: VendorInput[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setIn = <K extends "contact" | "address" | "taxInfo">(key: K, field: keyof VendorInput[K], value: string) =>
    setForm((f) => ({ ...f, [key]: { ...f[key], [field]: value } }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validateVendor(form);
    if (problem) { setError(problem); return; }
    setError(null);
    const payload = normalise(form);
    const onError = (err: Error) => setError(err.message);
    if (vendor) {
      update.mutate(
        { id: vendor.id, input: payload },
        { onSuccess: (v) => { pushToast(`${v.vendorName} updated`, "success"); onSaved(v); }, onError },
      );
    } else {
      create.mutate(payload, {
        onSuccess: (v) => { pushToast(`${v.vendorName} added (${v.code}) — pending approval`, "success"); onSaved(v); },
        onError,
      });
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={vendor ? `Edit Vendor — ${vendor.vendorName}` : "Add Vendor"}
      description={vendor ? `${vendor.code} · changes are recorded in the audit log.` : "New vendors start as Pending approval."}
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.formSection}>Business</div>
        <label className={`${styles.field} ${styles.fieldFull}`}>
          Vendor name *
          <input className={styles.input} value={form.vendorName} maxLength={100} onChange={(e) => set("vendorName", e.target.value)} placeholder="e.g. Freshfarm Agro" />
        </label>
        <label className={styles.field}>
          Category *
          <select className={styles.input} value={form.category} onChange={(e) => set("category", e.target.value as VendorInput["category"])}>
            {VENDOR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          Payment terms
          <select className={styles.input} value={form.paymentTerms} onChange={(e) => set("paymentTerms", e.target.value as VendorInput["paymentTerms"])}>
            {VENDOR_PAYMENT_TERMS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          GSTIN
          <input className={styles.input} value={form.taxInfo.gstin} maxLength={15} onChange={(e) => setIn("taxInfo", "gstin", e.target.value.toUpperCase())} placeholder="33ABCDE1234F1Z5" />
        </label>
        <label className={styles.field}>
          PAN
          <input className={styles.input} value={form.taxInfo.pan} maxLength={10} onChange={(e) => setIn("taxInfo", "pan", e.target.value.toUpperCase())} placeholder="ABCDE1234F" />
        </label>
        <label className={styles.field}>
          Lead time (days)
          <input className={styles.input} type="number" min={0} max={60} value={form.leadTimeDays} onChange={(e) => set("leadTimeDays", Number(e.target.value))} />
        </label>

        <div className={styles.formSection}>Contact</div>
        <label className={styles.field}>
          Contact name *
          <input className={styles.input} value={form.contact.name} maxLength={80} onChange={(e) => setIn("contact", "name", e.target.value)} />
        </label>
        <label className={styles.field}>
          Mobile *
          <input className={styles.input} value={form.contact.phone} onChange={(e) => setIn("contact", "phone", e.target.value)} placeholder="+91 98765 43210" />
        </label>
        <label className={`${styles.field} ${styles.fieldFull}`}>
          Email *
          <input className={styles.input} type="email" value={form.contact.email} maxLength={120} onChange={(e) => setIn("contact", "email", e.target.value)} />
        </label>

        <div className={styles.formSection}>Address</div>
        <label className={`${styles.field} ${styles.fieldFull}`}>
          Address *
          <input className={styles.input} value={form.address.line1} maxLength={200} onChange={(e) => setIn("address", "line1", e.target.value)} />
        </label>
        <label className={styles.field}>
          City *
          <input className={styles.input} value={form.address.city} onChange={(e) => setIn("address", "city", e.target.value)} />
        </label>
        <label className={styles.field}>
          State *
          <input className={styles.input} value={form.address.state} onChange={(e) => setIn("address", "state", e.target.value)} />
        </label>
        <label className={styles.field}>
          Pincode *
          <input className={styles.input} value={form.address.pincode} maxLength={6} inputMode="numeric" onChange={(e) => setIn("address", "pincode", e.target.value)} />
        </label>

        {error && <p className={styles.formError}>{error}</p>}
        <div className={styles.formActions}>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" size="sm" isLoading={saving}>
            {vendor ? "Save Changes" : "Add Vendor"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function VendorsPage() {
  const { data: vendors, isLoading, isError, refetch } = useVendors();
  const approve = useApproveVendor();
  const setStatus = useSetVendorStatus();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const vendorConfig = WORKFORCE_CONFIGS.vendors;
  const [tab, setTab] = useState(TABS[0]!);
  const [view, setView] = useState<ViewMode>("workspace");
  const [formVendor, setFormVendor] = useState<Vendor | null | undefined>(undefined);
  const [statusTarget, setStatusTarget] = useState<{ vendor: Vendor; status: "on_hold" | "offboarded" } | null>(null);
  const [reason, setReason] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (vendors ?? []).filter(
      (v) =>
        (!tab.status || v.status === tab.status) &&
        (!q || [v.vendorName, v.category, v.code, v.address.city, v.taxInfo.gstin].some((s) => s.toLowerCase().includes(q))),
    );
  }, [vendors, query, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !vendors) return <ErrorState message="Couldn't load vendors." onRetry={() => refetch()} />;

  const count = (s: VendorStatus) => vendors.filter((v) => v.status === s).length;
  const canCreate = can("vendors", "create");
  const canEdit = can("vendors", "edit");
  const canApprove = can("vendors", "approve");
  const selected: Vendor | undefined = filtered.find((v) => v.id === selectedId) ?? filtered[0];

  function doApprove(vendor: Vendor) {
    approve.mutate(vendor.id, {
      onSuccess: (v) => pushToast(`${v.vendorName} approved — now Active`, "success"),
      onError: (err: Error) => pushToast(`Couldn't approve: ${err.message}`, "error"),
    });
  }

  function confirmStatus() {
    if (!statusTarget) return;
    const { vendor, status } = statusTarget;
    setStatus.mutate(
      { id: vendor.id, status, reason: reason.trim() },
      {
        onSuccess: (v) => {
          pushToast(`${v.vendorName} ${status === "on_hold" ? "placed on hold" : "offboarded"}`, "success");
          setStatusTarget(null);
          setReason("");
        },
        onError: (err: Error) => pushToast(`Couldn't update status: ${err.message}`, "error"),
      },
    );
  }

  const vendorRows: WorkspaceRow[] = filtered.map((v) => [
    v.vendorName,
    v.code,
    v.category,
    `${v.contact.name} · ${v.contact.phone}`,
    v.address.city,
    v.taxInfo.gstin || "—",
    termsLabel(v.paymentTerms),
    { label: STATUS_META[v.status].label, tone: STATUS_META[v.status].tone },
  ]);

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="vendors" />

      <KpiStrip
        moduleId="vendors"
        kpis={[
          { value: String(vendors.length), label: "Vendors" },
          { value: String(count("active")), label: "Active" },
          { value: String(count("pending")), label: "Pending approval", color: count("pending") ? "var(--blue-tx)" : undefined },
          { value: String(count("on_hold")), label: "On hold", color: count("on_hold") ? "var(--amber-tx)" : undefined },
        ]}
      />

      {vendorConfig && vendorConfig.flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={vendorConfig.flow} activeIndex={vendorConfig.flowAt} />
        </Card>
      ) : null}

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t.label} type="button" className={styles.tabChip} data-active={t.label === tab.label} onClick={() => setTab(t)}>
            {t.label}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        <span className={styles.recordCount}>{filtered.length} records</span>
        <ViewToggle view={view} onChange={setView} />
        {canCreate ? (
          <Button variant="primary" size="sm" onClick={() => setFormVendor(null)}>
            + Add Vendor
          </Button>
        ) : null}
      </div>

      <input
        className={styles.search}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search name, code, category, city or GSTIN"
        aria-label="Search vendors"
      />

      {filtered.length === 0 ? (
        <EmptyState title={vendors.length === 0 ? "No vendors yet — add your first vendor" : "No vendors match"} />
      ) : view === "list" ? (
        <RecordsListTable
          columns={COLUMNS}
          rows={vendorRows}
          onRowClick={(i) => {
            setSelectedId(filtered[i]!.id);
            setView("workspace");
          }}
        />
      ) : (
        <div className={styles.board}>
          <Card className={styles.list}>
            {filtered.map((vendor) => (
              <button
                key={vendor.id}
                type="button"
                className={styles.listRow}
                data-selected={vendor.id === selected?.id}
                onClick={() => setSelectedId(vendor.id)}
              >
                <span className={styles.avatar}>{initials(vendor.vendorName)}</span>
                <div className={styles.listBody}>
                  <div className={styles.listName}>{vendor.vendorName}</div>
                  <div className={styles.listCategory}>{vendor.category}</div>
                </div>
                <span className={styles.statusDot} data-tone={STATUS_META[vendor.status].tone} />
              </button>
            ))}
          </Card>

          {selected ? (
            <div className={styles.detailCol}>
              <Card className={styles.detailCard}>
                <div className={styles.detailHeader}>
                  <span className={styles.avatarLg}>{initials(selected.vendorName)}</span>
                  <div className={styles.detailHeaderBody}>
                    <div className={styles.detailName}>{selected.vendorName}</div>
                    <div className={styles.detailCategory}>{selected.code} · {selected.category}</div>
                  </div>
                  <Badge label={STATUS_META[selected.status].label} tone={STATUS_META[selected.status].tone} />
                </div>

                {selected.statusReason && selected.status !== "active" ? (
                  <div className={styles.statusReason}>Reason: {selected.statusReason}</div>
                ) : null}

                <div className={styles.statsGrid}>
                  {[
                    ["Contact", selected.contact.name],
                    ["Mobile", selected.contact.phone],
                    ["Email", selected.contact.email],
                    ["Address", [selected.address.line1, selected.address.city, selected.address.state, selected.address.pincode].filter(Boolean).join(", ")],
                    ["GSTIN", selected.taxInfo.gstin || "—"],
                    ["PAN", selected.taxInfo.pan || "—"],
                    ["Payment terms", termsLabel(selected.paymentTerms)],
                    ["Lead time", `${selected.leadTimeDays} day${selected.leadTimeDays === 1 ? "" : "s"}`],
                  ].map(([label, value]) => (
                    <div key={label} className={styles.statCell}>
                      <span className={styles.statLabel}>{label}</span>
                      <span className={styles.statValue}>{value}</span>
                    </div>
                  ))}
                </div>

                {selected.status !== "offboarded" && (canEdit || canApprove) ? (
                  <div className={styles.actionsRow}>
                    {canEdit ? (
                      <Button size="sm" variant="primary" onClick={() => setFormVendor(selected)}>
                        Edit Vendor
                      </Button>
                    ) : null}
                    {canApprove && selected.status !== "active" ? (
                      <Button size="sm" isLoading={approve.isPending} onClick={() => doApprove(selected)}>
                        Approve vendor
                      </Button>
                    ) : null}
                    {canEdit && selected.status !== "on_hold" ? (
                      <Button size="sm" onClick={() => { setReason(""); setStatusTarget({ vendor: selected, status: "on_hold" }); }}>
                        Place on hold
                      </Button>
                    ) : null}
                    {canEdit ? (
                      <Button size="sm" variant="danger" onClick={() => { setReason(""); setStatusTarget({ vendor: selected, status: "offboarded" }); }}>
                        Offboard vendor
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </Card>
            </div>
          ) : null}
        </div>
      )}

      {formVendor !== undefined ? (
        <VendorFormDialog
          key={formVendor?.id ?? "new"}
          vendor={formVendor}
          onClose={() => setFormVendor(undefined)}
          onSaved={(v) => {
            setFormVendor(undefined);
            setSelectedId(v.id);
            if (tab.status && tab.status !== v.status) setTab(TABS[0]!);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={!!statusTarget}
        onOpenChange={(open) => { if (!open) setStatusTarget(null); }}
        title={statusTarget?.status === "offboarded" ? `Offboard ${statusTarget.vendor.vendorName}?` : `Place ${statusTarget?.vendor.vendorName ?? "vendor"} on hold?`}
        description={
          statusTarget?.status === "offboarded"
            ? "Offboarding is permanent — the vendor can no longer be edited or approved."
            : "No new purchase orders should be raised while the vendor is on hold. Approve the vendor to reactivate."
        }
        confirmLabel={statusTarget?.status === "offboarded" ? "Offboard" : "Place on hold"}
        tone={statusTarget?.status === "offboarded" ? "danger" : "primary"}
        isLoading={setStatus.isPending}
        confirmDisabled={reason.trim().length < 3}
        onConfirm={confirmStatus}
      >
        <label className={styles.field}>
          Reason *
          <textarea className={styles.input} rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="At least 3 characters" />
        </label>
      </ConfirmDialog>
    </div>
  );
}
