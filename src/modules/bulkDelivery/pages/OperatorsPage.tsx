import { useDeferredValue, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import {
  KEY,
  OPERATOR_VEHICLE_TYPES,
  errorText,
  fleetApi,
  opsApi,
  todayIst,
  type OperatorInput,
  type OperatorRow,
  type OperatorTab,
  type OperatorVehicleType,
  type PageFilter,
} from "@/modules/bulkDelivery/api";
import { LiveBar, SearchAndStore, TableRows, useDone, useStoreOptions } from "@/modules/bulkDelivery/opsParts";
import { Field, Pager, Select, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: [OperatorTab, string][] = [
  ["all", "Active"],
  ["available", "Available"],
  ["on_batch", "On a batch"],
  ["licence_due", "Licence due"],
  ["inactive", "Inactive"],
];
const LICENCE_TONE = { valid: "green", due: "amber", expired: "red", missing: "red" } as const;

interface Form {
  name: string;
  phone: string;
  storeId: string;
  vehicleType: OperatorVehicleType | "";
  licenceNumber: string;
  licenceValidTill: string;
  shiftStart: string;
  shiftEnd: string;
  vehicleId: string;
}
const EMPTY: Form = { name: "", phone: "", storeId: "", vehicleType: "", licenceNumber: "", licenceValidTill: "", shiftStart: "07:00", shiftEnd: "15:00", vehicleId: "" };

const normaliseLicence = (v: string) => v.replace(/[\s-]+/g, "").toUpperCase();
const normalisePhone = (v: string) => v.replace(/\D/g, "").slice(-10);

function validate(f: Form, isNew: boolean): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.name.trim().length < 2) e.name = "Enter the operator's name";
  if (isNew && !/^[6-9]\d{9}$/.test(normalisePhone(f.phone))) e.phone = "Enter a 10-digit Indian mobile number";
  if (!f.storeId) e.storeId = "Choose the home dark store";
  if (!f.vehicleType) e.vehicleType = "Choose the vehicle class";
  if (!/^[A-Z]{2}\d{13}$/.test(normaliseLicence(f.licenceNumber))) e.licenceNumber = "Enter a valid licence number, e.g. TN09 20110012345";
  if (!f.licenceValidTill) e.licenceValidTill = "Licence validity is required";
  else if (f.licenceValidTill < todayIst()) e.licenceValidTill = "Licence has already expired";
  if (!f.shiftStart) e.shiftStart = "Required";
  if (!f.shiftEnd) e.shiftEnd = "Required";
  else if (f.shiftStart === f.shiftEnd) e.shiftEnd = "Shift must have a duration";
  return e;
}

function fromRow(o: OperatorRow): Form {
  return {
    name: o.name,
    phone: o.phone,
    storeId: o.store?.id ?? "",
    vehicleType: o.vehicleType,
    licenceNumber: o.licence.number,
    licenceValidTill: o.licence.validTill ?? "",
    shiftStart: o.shift.start,
    shiftEnd: o.shift.end,
    vehicleId: o.defaultVehicle?.id ?? "",
  };
}

export function OperatorsPage() {
  const done = useDone();
  const { can } = usePermission();
  const canEdit = can("bd-ops", "edit");
  const connected = useOpsConnection();
  const [filter, setFilter] = useState<PageFilter<OperatorTab>>({ tab: "all", page: 1 });
  const deferred = useDeferredValue(filter);
  const list = useQuery({
    queryKey: [...KEY, "operators", deferred],
    queryFn: () => opsApi.operators(deferred),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });

  const [editing, setEditing] = useState<OperatorRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const stores = useStoreOptions(editing !== null);
  const editingRow = editing && editing !== "new" ? editing : null;
  const vehicles = useQuery({
    queryKey: [...KEY, "operator-vehicles", form.storeId],
    queryFn: () => fleetApi.vehicles({ storeId: form.storeId, tab: "bulk" }),
    enabled: editing !== null && !!form.storeId,
    select: (d) => d.rows.filter((v) => v.status.key !== "retired" && (!v.operator || v.operator.id === editingRow?.id)),
  });

  const save = useMutation({
    mutationFn: async () => {
      const input: OperatorInput = {
        name: form.name.trim(),
        storeId: form.storeId,
        vehicleType: form.vehicleType as OperatorVehicleType,
        licenceNumber: normaliseLicence(form.licenceNumber),
        licenceValidTill: form.licenceValidTill,
        shiftStart: form.shiftStart,
        shiftEnd: form.shiftEnd,
        vehicleId: form.vehicleId,
      };
      if (editing === "new") return opsApi.createOperator({ ...input, phone: normalisePhone(form.phone), vehicleId: form.vehicleId || undefined });
      const row = editing as OperatorRow;
      const before = fromRow(row);
      const patch: Partial<OperatorInput> = {};
      (Object.keys(input) as (keyof OperatorInput)[]).forEach((key) => {
        const prev = key === "licenceNumber" ? normaliseLicence(before.licenceNumber) : (before as unknown as Record<string, string>)[key];
        if (input[key] !== prev) (patch as Record<string, unknown>)[key] = input[key];
      });
      if (!Object.keys(patch).length) throw new Error("Nothing changed");
      return opsApi.updateOperator(row.id, { ...patch, updatedAt: row.updatedAt });
    },
    onSuccess: async (o) => {
      const isNew = editing === "new";
      setEditing(null);
      await done(isNew ? `${o.name} added (${o.code}) — they can sign in to the driver app with ${o.phone}` : `${o.name} updated`);
    },
    onError: (err) => setServerError(errorText(err)),
  });

  const isNew = editing === "new";
  const errors = touched ? validate(form, isNew) : {};
  const open = (row: OperatorRow | "new") => {
    setForm(row === "new" ? { ...EMPTY, storeId: filter.storeId ?? "" } : fromRow(row));
    setTouched(false);
    setServerError(null);
    setEditing(row);
  };
  const submit = () => {
    setTouched(true);
    setServerError(null);
    if (Object.keys(validate(form, isNew)).length) return;
    save.mutate();
  };

  const k = list.data?.kpis;
  const tab = filter.tab ?? "all";
  const onBatch = !!editingRow?.activeBatchId;

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Vehicle operators</div>
          <div className={base.sub}>Drivers for bulk e-autos and vans. A valid licence and a free shift are needed before an operator can take a batch.</div>
        </div>
        {can("bd-ops", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Add operator
          </Button>
        ) : null}
      </div>
      <LiveBar
        connected={connected}
        updatedAt={list.dataUpdatedAt}
        hint={connected ? "Updates as soon as an operator is added, edited, or put on a batch." : "Socket reconnecting — refreshing on a short timer."}
      />

      <KpiStrip
        moduleId="bd-ops"
        kpis={[
          { label: "Active operators", value: String(k?.active ?? "—") },
          { label: "Available", value: String(k?.available ?? "—"), color: "var(--green-tx)" },
          { label: "On a batch", value: String(k?.onBatch ?? "—") },
          { label: "Licence due in 30 days", value: String(k?.licenceDue ?? "—"), color: k?.licenceDue ? "var(--amber-tx)" : undefined },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={(t) => setFilter({ ...filter, tab: t, page: 1 })} />
      <SearchAndStore q={filter.q} storeId={filter.storeId} placeholder="Search name, phone, code or licence" onChange={(p) => setFilter({ ...filter, ...p, page: 1 })} />

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Operator</th>
              <th>Dark store</th>
              <th>Vehicle</th>
              <th>Shift</th>
              <th>Licence</th>
              <th>Availability</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <TableRows query={list} cols={7} noun="operators" empty={filter.q || filter.storeId ? "No operators match these filters." : tab === "all" ? "No operators yet. Add the first one." : "Nothing in this view."}>
              {(data) =>
                data.rows.map((o) => (
                  <tr key={o.id}>
                    <td>
                      {o.name}
                      <div className={base.muted}>
                        {o.code} · {o.phone}
                      </div>
                    </td>
                    <td>{o.store ? o.store.code : <span className={base.muted}>Not set</span>}</td>
                    <td>
                      {o.vehicleTypeLabel || "—"}
                      <div className={base.muted}>{o.defaultVehicle?.registration ?? "No default vehicle"}</div>
                    </td>
                    <td>{o.shift.start && o.shift.end ? `${o.shift.start}–${o.shift.end}` : "—"}</td>
                    <td>
                      <Badge label={o.licence.label} tone={LICENCE_TONE[o.licence.status]} />
                      <div className={base.muted}>{o.licence.number}</div>
                    </td>
                    <td>
                      <Badge label={o.availability} tone={o.availability === "Available" ? "green" : o.activeBatchId ? "blue" : "grey"} />
                    </td>
                    <td>
                      {canEdit ? (
                        <Button size="sm" variant="secondary" onClick={() => open(o)}>
                          Edit
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))
              }
            </TableRows>
          </tbody>
        </table>
      </div>
      {list.data ? <Pager page={list.data.page} limit={list.data.limit} total={list.data.total} onPage={(page) => setFilter({ ...filter, page })} /> : null}

      <Dialog
        open={editing !== null}
        onOpenChange={(o) => !o && !save.isPending && setEditing(null)}
        title={isNew ? "Add operator" : `Edit ${editingRow?.name ?? "operator"}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending}>
              {isNew ? "Add operator" : "Save changes"}
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        {onBatch ? <div className={styles.banner}>On {editingRow?.activeBatchId} — home store and default vehicle are locked until the run completes.</div> : null}
        <div className={styles.formGrid}>
          <Field label="Full name" error={errors.name}>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} placeholder="As on the driving licence" />
          </Field>
          <Field label="Mobile number" error={errors.phone} hint={isNew ? "Used to sign in to the driver app" : "Contact support to change a login number"}>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} disabled={!isNew} inputMode="tel" maxLength={14} placeholder="98765 43210" />
          </Field>
          <Field label="Home dark store" error={errors.storeId}>
            {onBatch ? (
              <div>{editingRow?.store?.code}</div>
            ) : (
              <Select value={form.storeId} onChange={(storeId) => setForm({ ...form, storeId, vehicleId: "" })} invalid={!!errors.storeId}>
                <option value="">{stores.isLoading ? "Loading stores…" : "Select a dark store"}</option>
                {(stores.data ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Vehicle class" error={errors.vehicleType}>
            <Select value={form.vehicleType} onChange={(v) => setForm({ ...form, vehicleType: v as OperatorVehicleType })} invalid={!!errors.vehicleType}>
              <option value="">Select a class</option>
              {Object.entries(OPERATOR_VEHICLE_TYPES).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Driving licence number" error={errors.licenceNumber}>
            <Input value={form.licenceNumber} onChange={(e) => setForm({ ...form, licenceNumber: e.target.value.toUpperCase() })} maxLength={20} placeholder="TN09 20110012345" />
          </Field>
          <Field label="Licence valid till" error={errors.licenceValidTill}>
            <Input type="date" min={todayIst()} value={form.licenceValidTill} onChange={(e) => setForm({ ...form, licenceValidTill: e.target.value })} />
          </Field>
          <Field label="Shift starts" error={errors.shiftStart}>
            <Input type="time" value={form.shiftStart} onChange={(e) => setForm({ ...form, shiftStart: e.target.value })} />
          </Field>
          <Field label="Shift ends" error={errors.shiftEnd}>
            <Input type="time" value={form.shiftEnd} onChange={(e) => setForm({ ...form, shiftEnd: e.target.value })} />
          </Field>
          <Field label="Default vehicle (optional)" full>
            {onBatch ? (
              <div>{editingRow?.defaultVehicle?.registration ?? "None"}</div>
            ) : (
              <Select value={form.vehicleId} onChange={(vehicleId) => setForm({ ...form, vehicleId })}>
                <option value="">{!form.storeId ? "Choose a store first" : "No default vehicle"}</option>
                {(vehicles.data ?? []).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registration} · {v.type}
                    {v.capacityBags ? ` · ${v.capacityBags} bags` : ""}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      </Dialog>
    </div>
  );
}
