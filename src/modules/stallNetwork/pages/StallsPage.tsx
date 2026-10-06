import { useDeferredValue, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import {
  DEACTIVATION_REASONS,
  STALL_DAYS,
  STALL_STATUS,
  errorText,
  stallNetworkApi,
  todayIst,
  type DeactivationReason,
  type ListFilter,
  type StaffAction,
  type StallDays,
  type StallRow,
  type StallStatus,
} from "@/modules/stallNetwork/api";
import { Field, Filters, KEY, Select, useAreaOptions } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

interface Form {
  areaId: string;
  name: string;
  address: string;
  openTime: string;
  closeTime: string;
  days: StallDays;
  status: "planned" | "setup_pending" | "active";
}
const EMPTY: Form = { areaId: "", name: "", address: "", openTime: "10:00", closeTime: "19:00", days: "all_days", status: "setup_pending" };

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (!f.areaId) e.areaId = "Choose an area";
  if (f.name.trim().length < 2) e.name = "Stall name must be at least 2 characters";
  if (f.address.trim().length < 5) e.address = "Location must be at least 5 characters";
  if (!f.openTime) e.openTime = "Opening time is required";
  if (!f.closeTime) e.closeTime = "Closing time is required";
  else if (f.openTime && f.openTime >= f.closeTime) e.closeTime = "Closing time must be after opening time";
  return e;
}

type StatusTarget = Exclude<StallStatus, "inactive">;

export function StallsPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canEdit = can("stalls", "edit");
  const [filter, setFilter] = useState<ListFilter>({});
  const deferred = useDeferredValue(filter);
  const list = useQuery({ queryKey: [...KEY, "stalls", deferred], queryFn: () => stallNetworkApi.stalls(deferred), refetchInterval: 60_000 });

  const [editing, setEditing] = useState<StallRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const areas = useAreaOptions(editing === "new");

  const [statusFor, setStatusFor] = useState<StallRow | null>(null);
  const [statusForm, setStatusForm] = useState<{ status: StatusTarget | ""; reason: string; until: string }>({ status: "", reason: "", until: "" });
  const [deactivating, setDeactivating] = useState<StallRow | null>(null);
  const [deact, setDeact] = useState<{ reason: DeactivationReason | ""; staffAction: StaffAction; targetStallId: string; note: string }>({
    reason: "",
    staffAction: "unassign",
    targetStallId: "",
    note: "",
  });
  const targets = useQuery({
    queryKey: [...KEY, "stall-options"],
    queryFn: () => stallNetworkApi.stallOptions(),
    enabled: !!deactivating?.employee,
  });

  const refresh = async (message: string) => {
    toast(message, "success");
    await qc.invalidateQueries({ queryKey: KEY });
  };

  const save = useMutation({
    mutationFn: async () => {
      const body = { name: form.name.trim(), address: form.address.trim(), openTime: form.openTime, closeTime: form.closeTime, days: form.days };
      if (editing === "new") return stallNetworkApi.createStall({ ...body, areaId: form.areaId, status: form.status });
      const row = editing as StallRow;
      const patch: Record<string, string> = {};
      (Object.keys(body) as (keyof typeof body)[]).forEach((key) => {
        if (body[key] !== row[key]) patch[key] = body[key];
      });
      if (!Object.keys(patch).length) throw new Error("Nothing changed");
      return stallNetworkApi.updateStall(row.id, { ...patch, updatedAt: row.updatedAt });
    },
    onSuccess: async () => {
      const msg = editing === "new" ? `Stall ${form.name.trim()} created` : `Stall ${form.name.trim()} updated`;
      setEditing(null);
      await refresh(msg);
    },
    onError: (err) => setServerError(errorText(err)),
  });

  const changeStatus = useMutation({
    mutationFn: () =>
      stallNetworkApi.setStallStatus(statusFor!.id, {
        status: statusForm.status as StatusTarget,
        reason: statusForm.reason.trim(),
        until: statusForm.status === "temporarily_closed" ? statusForm.until : undefined,
      }),
    onSuccess: async () => {
      const msg = `${statusFor?.name} is now ${STALL_STATUS[statusForm.status as StatusTarget].label.toLowerCase()}`;
      setStatusFor(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const deactivate = useMutation({
    mutationFn: () =>
      stallNetworkApi.deactivateStall(deactivating!.id, {
        reason: deact.reason as DeactivationReason,
        staffAction: deact.staffAction,
        targetStallId: deact.staffAction === "reassign" ? deact.targetStallId : undefined,
        note: deact.note.trim(),
      }),
    onSuccess: async (res) => {
      const msg = `${deactivating?.name} deactivated${res.employeeOutcome ? ` — employee ${res.employeeOutcome}` : ""}`;
      setDeactivating(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const errors = touched ? validate(form) : {};
  const open = (row: StallRow | "new") => {
    setForm(
      row === "new"
        ? { ...EMPTY, areaId: filter.areaId ?? "" }
        : { areaId: row.area?.id ?? "", name: row.name, address: row.address, openTime: row.openTime, closeTime: row.closeTime, days: row.days, status: "active" },
    );
    setTouched(false);
    setServerError(null);
    setEditing(row);
  };
  const submit = () => {
    setTouched(true);
    setServerError(null);
    if (Object.keys(validate(form)).length) return;
    save.mutate();
  };
  const openStatus = (row: StallRow) => {
    setStatusForm({ status: "", reason: "", until: "" });
    setStatusFor(row);
  };
  const openDeactivate = (row: StallRow) => {
    setDeact({ reason: "", staffAction: "unassign", targetStallId: "", note: "" });
    setDeactivating(row);
  };

  const statusError =
    !statusForm.status
      ? "Choose a status"
      : statusForm.reason.trim().length < 3
        ? "Give a reason (at least 3 characters)"
        : statusForm.status === "temporarily_closed" && (!statusForm.until || statusForm.until < todayIst())
          ? "Choose a reopening date from today onwards"
          : null;
  const deactError = !deact.reason
    ? "Choose why the stall is being deactivated"
    : deactivating?.employee && deact.staffAction === "reassign" && !deact.targetStallId
      ? "Choose the stall to move the employee to"
      : deact.note.trim().length < 5
        ? "Add a note (at least 5 characters)"
        : null;

  const k = list.data?.kpis;
  const filtered = !!(filter.q || filter.status || filter.areaId);

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Container stalls</div>
          <div className={base.sub}>Stalls promote the app around their area&apos;s dark store. Each stall is run by one stall employee.</div>
        </div>
        {can("stalls", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Create stall
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="stalls"
        kpis={[
          { label: "Open stalls", value: String(k?.stalls ?? "—") },
          { label: "Active", value: String(k?.active ?? "—") },
          { label: "Setting up", value: String(k?.settingUp ?? "—") },
          { label: "Closed / maintenance", value: String(k?.closed ?? "—") },
          { label: "Active without staff", value: String(k?.unstaffed ?? "—"), color: k?.unstaffed ? "var(--red-tx)" : undefined },
          { label: "Deactivated", value: String(k?.inactive ?? "—") },
        ]}
      />

      <Filters filter={filter} onChange={setFilter} statuses={STALL_STATUS} withArea placeholder="Search stall, code or location" />

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Stall</th>
              <th>Area</th>
              <th>Location</th>
              <th>Hours</th>
              <th>Employee</th>
              <th>Customers today</th>
              <th>Downloads / orders</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>Loading stalls…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load stalls")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !list.data?.rows.length ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>{filtered ? "No stalls match these filters." : "No stalls yet. Create an area first, then add its stalls."}</div>
                </td>
              </tr>
            ) : (
              list.data.rows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div>{s.name}</div>
                    <div className={base.muted}>{s.code}</div>
                  </td>
                  <td>{s.area ? s.area.name : <span className={base.muted}>Not mapped · {s.darkStore}</span>}</td>
                  <td>{s.address}</td>
                  <td className={styles.num}>
                    <div>{s.hours}</div>
                    <div className={base.muted}>{STALL_DAYS[s.days]}</div>
                  </td>
                  <td>
                    {s.employee ? (
                      <>
                        <div>{s.employee.name}</div>
                        <div className={base.muted}>{s.employee.code}</div>
                      </>
                    ) : (
                      <span className={base.muted}>Unassigned</span>
                    )}
                  </td>
                  <td className={styles.num}>{s.visitorsToday}</td>
                  <td className={styles.num}>
                    {s.downloads} / {s.firstOrders}
                  </td>
                  <td>
                    <Badge label={STALL_STATUS[s.status].label} tone={STALL_STATUS[s.status].tone} />
                    {s.statusReason && s.status !== "active" ? (
                      <div className={base.muted}>
                        {s.status === "inactive" ? DEACTIVATION_REASONS[s.statusReason as DeactivationReason] ?? s.statusReason : s.statusReason}
                        {s.closedUntil ? ` · until ${s.closedUntil}` : ""}
                      </div>
                    ) : null}
                  </td>
                  <td>
                    {canEdit ? (
                      <div className={base.rowActions}>
                        {s.status !== "inactive" ? (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => open(s)}>
                              Edit
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => openStatus(s)}>
                              Status
                            </Button>
                            <Button size="sm" variant="danger" onClick={() => openDeactivate(s)}>
                              Deactivate
                            </Button>
                          </>
                        ) : (
                          <Button size="sm" variant="secondary" onClick={() => openStatus(s)}>
                            Reactivate
                          </Button>
                        )}
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={editing !== null}
        onOpenChange={(o) => !o && !save.isPending && setEditing(null)}
        title={editing === "new" ? "Create stall" : `Edit ${editing?.code ?? "stall"}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending}>
              {editing === "new" ? "Create stall" : "Save changes"}
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        <div className={styles.formGrid}>
          {editing === "new" ? (
            <Field label="Area" error={errors.areaId} full>
              <Select value={form.areaId} onChange={(areaId) => setForm({ ...form, areaId })} invalid={!!errors.areaId}>
                <option value="">{areas.isLoading ? "Loading areas…" : "Select an area"}</option>
                {(areas.data ?? []).map((a) => {
                  const full = a.stalls.open >= a.targetStalls;
                  return (
                    <option key={a.id} value={a.id} disabled={a.status === "inactive" || full}>
                      {a.name} ({a.code}) · {a.stalls.open}/{a.targetStalls} stalls{a.status === "inactive" ? " · inactive" : full ? " · at target" : ""}
                    </option>
                  );
                })}
              </Select>
            </Field>
          ) : (
            <Field label="Area" hint="A stall stays in its area. Deactivate it and create a new one to move." full>
              <Input value={editing?.area?.name ?? "—"} disabled />
            </Field>
          )}
          <Field label="Stall name" error={errors.name}>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Adyar beach container" maxLength={80} />
          </Field>
          {editing === "new" ? (
            <Field label="Starting status">
              <Select value={form.status} onChange={(status) => setForm({ ...form, status: status as Form["status"] })}>
                <option value="planned">Planned</option>
                <option value="setup_pending">Setup pending</option>
                <option value="active">Active</option>
              </Select>
            </Field>
          ) : (
            <Field label="Operating days">
              <Select value={form.days} onChange={(days) => setForm({ ...form, days: days as StallDays })}>
                {Object.entries(STALL_DAYS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label="Location" error={errors.address} full>
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street and landmark" maxLength={200} />
          </Field>
          <Field label="Opens at" error={errors.openTime}>
            <Input type="time" value={form.openTime} onChange={(e) => setForm({ ...form, openTime: e.target.value })} />
          </Field>
          <Field label="Closes at" error={errors.closeTime}>
            <Input type="time" value={form.closeTime} onChange={(e) => setForm({ ...form, closeTime: e.target.value })} />
          </Field>
          {editing === "new" ? (
            <Field label="Operating days" full>
              <Select value={form.days} onChange={(days) => setForm({ ...form, days: days as StallDays })}>
                {Object.entries(STALL_DAYS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
        </div>
      </Dialog>

      <ConfirmDialog
        open={statusFor !== null}
        onOpenChange={(o) => !o && setStatusFor(null)}
        title={statusFor?.status === "inactive" ? `Reactivate ${statusFor?.name}` : `Change status of ${statusFor?.name ?? "stall"}`}
        description={statusFor ? `Currently ${STALL_STATUS[statusFor.status].label.toLowerCase()}.` : undefined}
        confirmLabel="Update status"
        isLoading={changeStatus.isPending}
        confirmDisabled={!!statusError}
        onConfirm={() => changeStatus.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="New status" full>
            <Select value={statusForm.status} onChange={(status) => setStatusForm({ ...statusForm, status: status as StatusTarget })}>
              <option value="">Select a status</option>
              {(Object.keys(STALL_STATUS) as StallStatus[])
                .filter((s) => s !== "inactive" && s !== statusFor?.status)
                .map((s) => (
                  <option key={s} value={s}>
                    {STALL_STATUS[s].label}
                  </option>
                ))}
            </Select>
          </Field>
          {statusForm.status === "temporarily_closed" ? (
            <Field label="Reopens on" full>
              <Input type="date" min={todayIst()} value={statusForm.until} onChange={(e) => setStatusForm({ ...statusForm, until: e.target.value })} />
            </Field>
          ) : null}
          <Field label="Reason" full hint={statusError ?? undefined}>
            <Input value={statusForm.reason} onChange={(e) => setStatusForm({ ...statusForm, reason: e.target.value })} maxLength={200} placeholder="e.g. Canopy repair" />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={deactivating !== null}
        onOpenChange={(o) => !o && setDeactivating(null)}
        title={`Deactivate ${deactivating?.name ?? "stall"}?`}
        description="The stall stops taking customers and can no longer be assigned staff. Its history is kept."
        confirmLabel="Deactivate stall"
        tone="danger"
        isLoading={deactivate.isPending}
        confirmDisabled={!!deactError}
        onConfirm={() => deactivate.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Reason" full>
            <Select value={deact.reason} onChange={(reason) => setDeact({ ...deact, reason: reason as DeactivationReason })}>
              <option value="">Select a reason</option>
              {Object.entries(DEACTIVATION_REASONS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          {deactivating?.employee ? (
            <Field label={`What happens to ${deactivating.employee.name}?`} full>
              <div className={styles.radioRow}>
                {(
                  [
                    ["unassign", "Move to the unassigned pool"],
                    ["reassign", "Move to another stall"],
                    ["exit", "End their employment"],
                  ] as const
                ).map(([v, l]) => (
                  <label key={v}>
                    <input type="radio" name="staffAction" checked={deact.staffAction === v} onChange={() => setDeact({ ...deact, staffAction: v })} />
                    {l}
                  </label>
                ))}
              </div>
            </Field>
          ) : null}
          {deactivating?.employee && deact.staffAction === "reassign" ? (
            <Field label="Move to stall" full>
              <Select value={deact.targetStallId} onChange={(targetStallId) => setDeact({ ...deact, targetStallId })}>
                <option value="">{targets.isLoading ? "Loading stalls…" : "Select a stall without staff"}</option>
                {(targets.data ?? [])
                  .filter((o) => o.id !== deactivating.id && o.available)
                  .map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.code}){o.areaName ? ` · ${o.areaName}` : ""}
                    </option>
                  ))}
              </Select>
            </Field>
          ) : null}
          <Field label="Note" full hint={deactError ?? undefined}>
            <textarea className={base.textarea} value={deact.note} onChange={(e) => setDeact({ ...deact, note: e.target.value })} maxLength={300} placeholder="What happened and what's next" />
          </Field>
        </div>
      </ConfirmDialog>
    </div>
  );
}
