import { useDeferredValue, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { PHONE_RE, STALL_STATUS, errorText, stallNetworkApi, type ConversionRow, type ConversionTab } from "@/modules/stallNetwork/api";
import { Field, KEY, Pager, Select, Tabs, useAreaOptions } from "@/modules/stallNetwork/parts";
import { formatRecordedAt } from "@/modules/stallManager/api";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";
import type { Tone } from "@/types/common";

const TABS: [ConversionTab, string][] = [
  ["all", "All"],
  ["today", "Today"],
  ["completed", "First order placed"],
  ["registered_no_order", "Registered, no order"],
  ["dropped", "Dropped after download"],
];
const STATUS_TONE: Record<string, Tone> = { completed: "green", registered_no_order: "blue", dropped: "amber", interaction: "grey" };

interface Form {
  stallId: string;
  customerName: string;
  phone: string;
  locality: string;
  appDownloaded: boolean;
  registered: boolean;
  orderPlaced: boolean;
  notes: string;
}
const EMPTY: Form = { stallId: "", customerName: "", phone: "", locality: "", appDownloaded: false, registered: false, orderPlaced: false, notes: "" };

function validate(f: Form, stallStatus?: string): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (!f.stallId) e.stallId = "Choose the stall";
  else if (stallStatus && stallStatus !== "active") e.stallId = "Activate this stall in Stall Directory before recording a conversion";
  if (f.customerName.trim().length < 2) e.customerName = "Customer name must be at least 2 characters";
  if (!PHONE_RE.test(f.phone)) e.phone = "Enter a valid 10-digit Indian mobile number";
  if (f.locality.trim().length < 2) e.locality = "Locality is required";
  return e;
}

const Yes = ({ on }: { on: boolean }) => <span className={on ? undefined : base.muted}>{on ? "Yes" : "No"}</span>;

export function StallConversionsPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const [tab, setTab] = useState<ConversionTab>("all");
  const [q, setQ] = useState("");
  const [areaId, setAreaId] = useState("");
  const [stallId, setStallId] = useState("");
  const [page, setPage] = useState(1);
  const deferredQ = useDeferredValue(q);
  const areas = useAreaOptions();
  const list = useQuery({
    queryKey: [...KEY, "conversions", tab, deferredQ, areaId, stallId, page],
    queryFn: () => stallNetworkApi.conversions({ tab, q: deferredQ, areaId, stallId, page }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const stalls = useQuery({ queryKey: [...KEY, "stall-options"], queryFn: () => stallNetworkApi.stallOptions(), enabled: open });
  const openStalls = stalls.data ?? [];

  const save = useMutation({
    mutationFn: () =>
      stallNetworkApi.createConversion({
        stallId: form.stallId,
        customerName: form.customerName.trim(),
        phone: form.phone,
        locality: form.locality.trim(),
        appDownloaded: form.appDownloaded,
        registered: form.registered,
        orderPlaced: form.orderPlaced,
        notes: form.notes.trim() || undefined,
      }),
    onSuccess: async (row: ConversionRow) => {
      toast(`Conversion recorded for ${row.customerName}`, "success");
      setOpen(false);
      setTab("all");
      setPage(1);
      await qc.invalidateQueries({ queryKey: KEY });
    },
    onError: (err) => setServerError(errorText(err)),
  });

  const selected = openStalls.find((s) => s.id === form.stallId);
  const errors = touched ? validate(form, selected?.status) : {};
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };
  const setArea = (next: string) => {
    setAreaId(next);
    setStallId("");
    setPage(1);
  };
  /** Funnel steps imply the earlier ones, so ticking a later step ticks the earlier ones and vice versa. */
  const setStep = (step: "appDownloaded" | "registered" | "orderPlaced", on: boolean) => {
    const order = ["appDownloaded", "registered", "orderPlaced"] as const;
    const idx = order.indexOf(step);
    const next = { ...form };
    order.forEach((s, i) => {
      if (on && i <= idx) next[s] = true;
      if (!on && i >= idx) next[s] = false;
    });
    setForm(next);
  };
  const submit = () => {
    setTouched(true);
    setServerError(null);
    if (Object.keys(validate(form, selected?.status)).length) return;
    save.mutate();
  };

  const k = list.data?.kpis;
  const stallRows = list.data?.stalls ?? [];

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Customer conversions</div>
          <div className={base.sub}>Every customer a stall talks to, and how far they got: app download, registration, first order. A customer counts once.</div>
        </div>
        {can("stall-conv", "create") ? (
          <Button
            variant="primary"
            onClick={() => {
              setForm(EMPTY);
              setTouched(false);
              setServerError(null);
              setOpen(true);
            }}
          >
            Record conversion
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="stall-conv"
        kpis={[
          { label: "Customers today", value: String(k?.interactionsToday ?? "—") },
          { label: "Downloads today", value: String(k?.downloadsToday ?? "—") },
          { label: "Registered today", value: String(k?.registeredToday ?? "—") },
          { label: "First orders today", value: String(k?.firstOrdersToday ?? "—") },
          { label: "Conversion today", value: k ? `${k.conversionRateToday}%` : "—" },
          { label: "Total conversions", value: String(k?.lifetimeConversions ?? "—") },
        ]}
      />

      <div className={base.cardTitle}>Container stalls</div>
      <div className={base.sub}>Live stalls from the directory. Select one to see only its customers. A stall with no customers yet still appears here.</div>
      <div className={`${base.tableWrap} ${styles.stallPick}`}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Stall</th>
              <th>Area</th>
              <th>Employee</th>
              <th>Status</th>
              <th>Customers</th>
              <th>Today</th>
              <th>First orders</th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={7}>
                  <div className={base.empty}>Loading stalls…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={7}>
                  <div className={base.empty}>{errorText(list.error, "Couldn't load stalls")}</div>
                </td>
              </tr>
            ) : !stallRows.length ? (
              <tr>
                <td colSpan={7}>
                  <div className={base.empty}>{areaId ? "No container stalls in this area." : "No container stalls yet. Create one in Stall Directory."}</div>
                </td>
              </tr>
            ) : (
              stallRows.map((s) => (
                <tr key={s.id} data-selected={stallId === s.id || undefined} onClick={() => reset(setStallId)(stallId === s.id ? "" : s.id)}>
                  <td>
                    <div>{s.name}</div>
                    <div className={base.muted}>{s.code}</div>
                  </td>
                  <td>{s.areaName || <span className={base.muted}>—</span>}</td>
                  <td>{s.employeeName || <span className={base.muted}>—</span>}</td>
                  <td>
                    <Badge label={STALL_STATUS[s.status]?.label ?? s.status} tone={STALL_STATUS[s.status]?.tone ?? "grey"} />
                  </td>
                  <td>{s.customers}</td>
                  <td>{s.today}</td>
                  <td>{s.firstOrders}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Tabs tabs={TABS} value={tab} onChange={reset(setTab)} counts={list.data?.tabCounts} />
      <div className={base.filters}>
        <div className={styles.search}>
          <Input value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Search customer, mobile, stall or locality" aria-label="Search" />
        </div>
        <Select value={areaId} onChange={setArea}>
          <option value="">All areas</option>
          {(areas.data ?? []).map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({a.code})
            </option>
          ))}
        </Select>
      </div>

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Conversion</th>
              <th>Stall</th>
              <th>Employee</th>
              <th>Customer</th>
              <th>Downloaded</th>
              <th>Registered</th>
              <th>First order</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>Loading conversions…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load conversions")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !list.data?.rows.length ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>{q || areaId || stallId || tab !== "all" ? "No conversions match this view." : "No conversions recorded yet."}</div>
                </td>
              </tr>
            ) : (
              list.data.rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div>{r.code}</div>
                    <div className={base.muted}>
                      {formatRecordedAt(r.recordedAt)} · {r.source === "admin" ? `by ${r.recordedBy}` : "stall app"}
                    </div>
                  </td>
                  <td>
                    <div>{r.stall.name}</div>
                    <div className={base.muted}>{r.areaName}</div>
                  </td>
                  <td>{r.employeeName || <span className={base.muted}>—</span>}</td>
                  <td>
                    <div>{r.customerName}</div>
                    <div className={base.muted}>
                      {r.phone} · {r.locality}
                    </div>
                  </td>
                  <td>
                    <Yes on={r.appDownloaded} />
                  </td>
                  <td>
                    <Yes on={r.registered} />
                  </td>
                  <td>
                    <Yes on={r.orderPlaced} />
                  </td>
                  <td>
                    <Badge label={r.status.label} tone={STATUS_TONE[r.status.key] ?? "grey"} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {list.data ? <Pager page={list.data.page} limit={list.data.limit} total={list.data.total} onPage={setPage} /> : null}

      <Dialog
        open={open}
        onOpenChange={(o) => !o && !save.isPending && setOpen(false)}
        title="Record conversion"
        description="Log a customer met at an active stall. The stall's current employee gets the credit."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending}>
              Record conversion
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        <div className={styles.formGrid}>
          <Field
            label="Stall"
            error={errors.stallId}
            hint={
              selected
                ? `Employee: ${selected.employeeName ?? "none assigned"}${selected.status === "active" ? "" : ` · ${STALL_STATUS[selected.status]?.label ?? selected.status}`}`
                : "Every open stall is listed. Only an active stall can record a conversion."
            }
            full
          >
            <Select value={form.stallId} onChange={(next) => setForm({ ...form, stallId: next })} invalid={!!errors.stallId}>
              <option value="">{stalls.isLoading ? "Loading stalls…" : "Select a stall"}</option>
              {openStalls.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}){s.areaName ? ` · ${s.areaName}` : ""}
                  {s.status === "active" ? "" : ` · ${STALL_STATUS[s.status]?.label ?? s.status}`}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Customer name" error={errors.customerName}>
            <Input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} maxLength={60} />
          </Field>
          <Field label="Mobile" error={errors.phone}>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} inputMode="numeric" placeholder="10-digit mobile" />
          </Field>
          <Field label="Locality" error={errors.locality} full>
            <Input value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} maxLength={80} placeholder="e.g. Besant Nagar" />
          </Field>
          <Field label="How far did they get?" full>
            <div className={styles.radioRow}>
              <label>
                <input type="checkbox" checked={form.appDownloaded} onChange={(e) => setStep("appDownloaded", e.target.checked)} /> Downloaded the app
              </label>
              <label>
                <input type="checkbox" checked={form.registered} onChange={(e) => setStep("registered", e.target.checked)} /> Registered an account
              </label>
              <label>
                <input type="checkbox" checked={form.orderPlaced} onChange={(e) => setStep("orderPlaced", e.target.checked)} /> Placed their first order
              </label>
            </div>
          </Field>
          <Field label="Notes (optional)" full>
            <textarea className={base.textarea} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={300} />
          </Field>
        </div>
      </Dialog>
    </div>
  );
}
