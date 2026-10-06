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
  EMPLOYEE_STATUS,
  PHONE_RE,
  errorText,
  inr,
  stallNetworkApi,
  todayIst,
  type EmployeeRow,
  type EmployeeStatus,
  type ListFilter,
} from "@/modules/stallNetwork/api";
import { Field, Filters, KEY, Select, useAreaOptions } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

interface Form {
  name: string;
  phone: string;
  email: string;
  areaId: string;
  fixedSalary: string;
  joinedOn: string;
  stallId: string;
  status: EmployeeStatus;
}
const EMPTY: Form = { name: "", phone: "", email: "", areaId: "", fixedSalary: "", joinedOn: todayIst(), stallId: "", status: "unassigned" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.name.trim().length < 2) e.name = "Name must be at least 2 characters";
  if (!PHONE_RE.test(f.phone)) e.phone = "Enter a valid 10-digit Indian mobile number";
  if (f.email.trim() && !EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid email";
  if (!f.areaId) e.areaId = "Choose an area";
  const salary = Number(f.fixedSalary);
  if (!f.fixedSalary || !Number.isInteger(salary) || salary < 8000 || salary > 100000) e.fixedSalary = "Enter ₹8,000 – ₹1,00,000 in whole rupees";
  if (!f.joinedOn) e.joinedOn = "Joining date is required";
  return e;
}

/** Statuses an admin can set by hand; "unassigned" follows from unassigning. */
function statusChoices(row: EmployeeRow): EmployeeStatus[] {
  const placed = !!row.stall;
  return (["active", "on_leave", "suspended", "exited"] as EmployeeStatus[]).filter((s) => s === row.status || placed || (s !== "active" && s !== "on_leave"));
}

export function StallEmployeesPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canEdit = can("stall-staff", "edit");
  const [filter, setFilter] = useState<ListFilter>({});
  const deferred = useDeferredValue(filter);
  const list = useQuery({ queryKey: [...KEY, "employees", deferred], queryFn: () => stallNetworkApi.employees(deferred), refetchInterval: 60_000 });

  const [editing, setEditing] = useState<EmployeeRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [assigning, setAssigning] = useState<EmployeeRow | null>(null);
  const [assign, setAssign] = useState({ stallId: "", note: "" });
  const [unassigning, setUnassigning] = useState<EmployeeRow | null>(null);

  const areas = useAreaOptions(editing !== null);
  const optionsFor = assigning?.id ?? (editing === "new" ? "new" : null);
  const stallOptions = useQuery({
    queryKey: [...KEY, "stall-options", optionsFor],
    queryFn: () => stallNetworkApi.stallOptions(assigning?.id),
    enabled: optionsFor !== null,
  });

  const refresh = async (message: string) => {
    toast(message, "success");
    await qc.invalidateQueries({ queryKey: KEY });
  };

  const save = useMutation({
    mutationFn: async () => {
      const body = {
        name: form.name.trim(),
        phone: form.phone,
        email: form.email.trim().toLowerCase(),
        areaId: form.areaId,
        fixedSalary: Number(form.fixedSalary),
        joinedOn: form.joinedOn,
      };
      if (editing === "new") return stallNetworkApi.createEmployee({ ...body, stallId: form.stallId || undefined });
      const row = editing as EmployeeRow;
      const patch: Record<string, unknown> = {};
      if (body.name !== row.name) patch.name = body.name;
      if (body.phone !== row.phone) patch.phone = body.phone;
      if (body.email !== row.email) patch.email = body.email;
      if (body.areaId !== row.area?.id) patch.areaId = body.areaId;
      if (body.fixedSalary !== row.fixedSalary) patch.fixedSalary = body.fixedSalary;
      if (body.joinedOn !== row.joinedOn) patch.joinedOn = body.joinedOn;
      if (form.status !== row.status) patch.status = form.status;
      if (!Object.keys(patch).length) throw new Error("Nothing changed");
      return stallNetworkApi.updateEmployee(row.id, { ...patch, updatedAt: row.updatedAt });
    },
    onSuccess: async () => {
      const msg = editing === "new" ? `${form.name.trim()} added${form.stallId ? " and assigned" : ""}` : `${form.name.trim()} updated`;
      setEditing(null);
      await refresh(msg);
    },
    onError: (err) => setServerError(errorText(err)),
  });

  const doAssign = useMutation({
    mutationFn: () => stallNetworkApi.assignEmployee(assigning!.id, { stallId: assign.stallId, note: assign.note.trim() || undefined }),
    onSuccess: async () => {
      const stall = stallOptions.data?.find((o) => o.id === assign.stallId);
      const msg = `${assigning?.name} assigned to ${stall?.name ?? "the stall"}`;
      setAssigning(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const doUnassign = useMutation({
    mutationFn: () => stallNetworkApi.unassignEmployee(unassigning!.id),
    onSuccess: async () => {
      const msg = `${unassigning?.name} moved to the unassigned pool`;
      setUnassigning(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const errors = touched ? validate(form) : {};
  const open = (row: EmployeeRow | "new") => {
    setForm(
      row === "new"
        ? { ...EMPTY, areaId: filter.areaId ?? "", joinedOn: todayIst() }
        : {
            name: row.name,
            phone: row.phone,
            email: row.email,
            areaId: row.area?.id ?? "",
            fixedSalary: String(row.fixedSalary),
            joinedOn: row.joinedOn,
            stallId: "",
            status: row.status,
          },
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
  const openAssign = (row: EmployeeRow) => {
    setAssign({ stallId: "", note: "" });
    setAssigning(row);
  };

  const k = list.data?.kpis;
  const filtered = !!(filter.q || filter.status || filter.areaId);
  const editingRow = editing && editing !== "new" ? editing : null;
  const createStalls = (stallOptions.data ?? []).filter((o) => o.available && o.areaId === form.areaId);
  const areaLocked = !!editingRow?.stall;

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Stall employees</div>
          <div className={base.sub}>Promoters who run the container stalls. One employee per stall; salaries are fixed monthly.</div>
        </div>
        {can("stall-staff", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Add employee
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="stall-staff"
        kpis={[
          { label: "Employees", value: String(k?.employees ?? "—") },
          { label: "Working a stall", value: String(k?.active ?? "—") },
          { label: "Unassigned", value: String(k?.unassigned ?? "—"), color: k?.unassigned ? "var(--amber-tx)" : undefined },
          { label: "On leave", value: String(k?.onLeave ?? "—") },
          { label: "Suspended", value: String(k?.suspended ?? "—") },
          { label: "Monthly fixed payroll", value: k ? inr(k.monthlyPayroll) : "—" },
        ]}
      />

      <Filters filter={filter} onChange={setFilter} statuses={EMPLOYEE_STATUS} withArea placeholder="Search name, code or mobile" />

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Area</th>
              <th>Stall</th>
              <th>Stall customers</th>
              <th>Fixed salary</th>
              <th>Joined</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>Loading employees…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load employees")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !list.data?.rows.length ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>{filtered ? "No employees match these filters." : "No stall employees yet."}</div>
                </td>
              </tr>
            ) : (
              list.data.rows.map((e) => (
                <tr key={e.id}>
                  <td>
                    <div>{e.name}</div>
                    <div className={base.muted}>
                      {e.code} · {e.phone}
                    </div>
                  </td>
                  <td>{e.area?.name ?? "—"}</td>
                  <td>
                    {e.stall ? (
                      <>
                        <div>{e.stall.name}</div>
                        <div className={base.muted}>{e.stall.code}</div>
                      </>
                    ) : (
                      <span className={base.muted}>—</span>
                    )}
                  </td>
                  <td className={styles.num}>{e.stall ? `${e.stallCustomers} (${e.stallOrders} ordered)` : "—"}</td>
                  <td className={styles.num}>{inr(e.fixedSalary)}</td>
                  <td className={styles.num}>{e.joinedOn}</td>
                  <td>
                    <Badge label={EMPLOYEE_STATUS[e.status].label} tone={EMPLOYEE_STATUS[e.status].tone} />
                  </td>
                  <td>
                    {canEdit && e.status !== "exited" ? (
                      <div className={base.rowActions}>
                        <Button size="sm" variant="secondary" onClick={() => open(e)}>
                          Edit
                        </Button>
                        {e.status !== "suspended" ? (
                          <Button size="sm" variant="ghost" onClick={() => openAssign(e)}>
                            {e.stall ? "Reassign" : "Assign stall"}
                          </Button>
                        ) : null}
                        {e.stall ? (
                          <Button size="sm" variant="ghost" onClick={() => setUnassigning(e)}>
                            Unassign
                          </Button>
                        ) : null}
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
        title={editing === "new" ? "Add stall employee" : `Edit ${editingRow?.code ?? "employee"}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending}>
              {editing === "new" ? "Add employee" : "Save changes"}
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        <div className={styles.formGrid}>
          <Field label="Full name" error={errors.name}>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} />
          </Field>
          <Field label="Mobile" error={errors.phone}>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              inputMode="numeric"
              placeholder="10-digit mobile"
            />
          </Field>
          <Field label="Email (optional)" error={errors.email} hint="Used for assignment notifications">
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" />
          </Field>
          <Field label="Area" error={errors.areaId} hint={areaLocked ? "Unassign from the stall to change area" : undefined}>
            <Select value={form.areaId} onChange={(areaId) => setForm({ ...form, areaId, stallId: "" })} invalid={!!errors.areaId}>
              <option value="">{areas.isLoading ? "Loading areas…" : "Select an area"}</option>
              {(areas.data ?? []).map((a) => (
                <option key={a.id} value={a.id} disabled={a.status === "inactive" || (areaLocked && a.id !== editingRow?.area?.id)}>
                  {a.name} ({a.code}){a.status === "inactive" ? " · inactive" : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Fixed monthly salary (₹)" error={errors.fixedSalary}>
            <Input type="number" min={8000} max={100000} step={500} value={form.fixedSalary} onChange={(e) => setForm({ ...form, fixedSalary: e.target.value })} />
          </Field>
          <Field label="Joined on" error={errors.joinedOn}>
            <Input type="date" value={form.joinedOn} onChange={(e) => setForm({ ...form, joinedOn: e.target.value })} />
          </Field>
          {editing === "new" ? (
            <Field label="Assign to stall (optional)" hint={form.areaId && !createStalls.length ? "No free stalls in this area" : undefined} full>
              <Select value={form.stallId} onChange={(stallId) => setForm({ ...form, stallId })}>
                <option value="">{form.areaId ? "Leave unassigned" : "Choose an area first"}</option>
                {createStalls.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.code})
                  </option>
                ))}
              </Select>
            </Field>
          ) : editingRow ? (
            <Field label="Status" hint={form.status === "suspended" || form.status === "exited" ? "This releases their stall" : undefined} full>
              <Select value={form.status} onChange={(status) => setForm({ ...form, status: status as EmployeeStatus })}>
                {editingRow.status === "unassigned" ? <option value="unassigned">Unassigned</option> : null}
                {statusChoices(editingRow).map((s) => (
                  <option key={s} value={s}>
                    {EMPLOYEE_STATUS[s].label}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
        </div>
      </Dialog>

      <ConfirmDialog
        open={assigning !== null}
        onOpenChange={(o) => !o && setAssigning(null)}
        title={`${assigning?.stall ? "Reassign" : "Assign"} ${assigning?.name ?? "employee"}`}
        description={assigning?.stall ? `Currently at ${assigning.stall.name}. Their area follows the new stall.` : "Their area follows the stall you pick."}
        confirmLabel="Assign"
        isLoading={doAssign.isPending}
        confirmDisabled={!assign.stallId}
        onConfirm={() => doAssign.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Stall" full hint="Only open stalls are listed; staffed ones are disabled.">
            <Select value={assign.stallId} onChange={(stallId) => setAssign({ ...assign, stallId })}>
              <option value="">{stallOptions.isLoading ? "Loading stalls…" : "Select a stall"}</option>
              {(stallOptions.data ?? [])
                .filter((o) => o.id !== assigning?.stall?.id)
                .map((o) => (
                  <option key={o.id} value={o.id} disabled={!o.available}>
                    {o.name} ({o.code}){o.areaName ? ` · ${o.areaName}` : ""}
                    {!o.available && o.employeeName ? ` — ${o.employeeName}` : ""}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Note to employee (optional)" full>
            <Input value={assign.note} onChange={(e) => setAssign({ ...assign, note: e.target.value })} maxLength={300} placeholder="e.g. Start Monday 10 AM" />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={unassigning !== null}
        onOpenChange={(o) => !o && setUnassigning(null)}
        title={`Unassign ${unassigning?.name ?? "employee"}?`}
        description={unassigning?.stall ? `${unassigning.stall.name} will have no employee until someone is assigned.` : undefined}
        confirmLabel="Unassign"
        tone="danger"
        isLoading={doUnassign.isPending}
        onConfirm={() => doUnassign.mutate()}
      />
    </div>
  );
}
