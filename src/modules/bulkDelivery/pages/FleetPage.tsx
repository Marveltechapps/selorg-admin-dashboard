import { useDeferredValue, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import {
  BULK_TYPES,
  FUEL_FOR_TYPE,
  KEY,
  REGISTRATION_RE,
  RETIRE_REASONS,
  VEHICLE_TYPES,
  errorText,
  fleetApi,
  normaliseRegistration,
  todayIst,
  type FuelType,
  type RetireReason,
  type VehicleFilter,
  type VehicleInput,
  type VehicleRow,
  type VehicleTab,
  type VehicleType,
} from "@/modules/bulkDelivery/api";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import { Field, Pager, Select, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

interface Form {
  registration: string;
  type: VehicleType;
  fuelType: FuelType;
  homeStoreId: string;
  capacityBags: string;
  capacityKg: string;
  rcValidTill: string;
  insuranceValidTill: string;
  pucValidTill: string;
  odometerKm: string;
  notes: string;
}

const EMPTY: Form = {
  registration: "",
  type: "E-Auto",
  fuelType: "EV",
  homeStoreId: "",
  capacityBags: "",
  capacityKg: "",
  rcValidTill: "",
  insuranceValidTill: "",
  pucValidTill: "",
  odometerKm: "",
  notes: "",
};

const TABS: [VehicleTab, string][] = [
  ["all", "All vehicles"],
  ["bulk", "Bulk (e-auto / van)"],
  ["single", "Single-order"],
  ["service", "In service"],
  ["documents", "Documents due"],
  ["retired", "Retired"],
];

function validate(f: Form, isNew: boolean): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  const motorised = f.type !== "Bicycle";
  const reg = normaliseRegistration(f.registration);
  if (motorised && !reg) e.registration = "Registration number is required";
  else if (reg && !REGISTRATION_RE.test(reg)) e.registration = "Use a valid registration, e.g. TN09AB1234";
  if (!FUEL_FOR_TYPE[f.type].includes(f.fuelType)) e.fuelType = `${f.type} runs on ${FUEL_FOR_TYPE[f.type].join(" / ")}`;
  if (!f.homeStoreId) e.homeStoreId = "Choose the home dark store";
  const bags = f.capacityBags.trim();
  if (BULK_TYPES.has(f.type) && !bags) e.capacityBags = "Bag capacity is required for bulk vehicles";
  else if (bags && (!/^\d+$/.test(bags) || Number(bags) < 1 || Number(bags) > 200)) e.capacityBags = "1–200 bags";
  const kg = f.capacityKg.trim();
  if (kg && (!Number.isFinite(Number(kg)) || Number(kg) < 1 || Number(kg) > 2000)) e.capacityKg = "1–2000 kg";
  if (motorised && !f.rcValidTill) e.rcValidTill = "RC validity is required";
  if (motorised && !f.insuranceValidTill) e.insuranceValidTill = "Insurance validity is required";
  if (isNew) {
    if (f.rcValidTill && f.rcValidTill < todayIst()) e.rcValidTill = "RC has already expired";
    if (f.insuranceValidTill && f.insuranceValidTill < todayIst()) e.insuranceValidTill = "Insurance has already expired";
  }
  const odo = f.odometerKm.trim();
  if (odo && (!Number.isFinite(Number(odo)) || Number(odo) < 0)) e.odometerKm = "Enter a reading in km";
  return e;
}

function toInput(f: Form): VehicleInput {
  const num = (s: string) => (s.trim() ? Number(s) : undefined);
  return {
    registration: normaliseRegistration(f.registration) || undefined,
    type: f.type,
    fuelType: f.fuelType,
    homeStoreId: f.homeStoreId,
    capacityBags: num(f.capacityBags),
    capacityKg: num(f.capacityKg),
    rcValidTill: f.rcValidTill || undefined,
    insuranceValidTill: f.insuranceValidTill || undefined,
    pucValidTill: f.pucValidTill || undefined,
    odometerKm: num(f.odometerKm),
    notes: f.notes.trim(),
  };
}

function fromRow(v: VehicleRow): Form {
  return {
    registration: v.registration.startsWith("CYCLE-") ? "" : v.registration,
    type: v.type,
    fuelType: v.fuelType,
    homeStoreId: v.homeStore?.id ?? "",
    capacityBags: v.capacityBags != null ? String(v.capacityBags) : "",
    capacityKg: v.capacityKg != null ? String(v.capacityKg) : "",
    rcValidTill: v.documents.rcValidTill ?? "",
    insuranceValidTill: v.documents.insuranceValidTill ?? "",
    pucValidTill: v.documents.pucValidTill ?? "",
    odometerKm: String(v.odometerKm ?? ""),
    notes: v.notes ?? "",
  };
}

export function FleetPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canEdit = can("vehicles", "edit");
  const canRetire = can("vehicles", "delete");
  const connected = useOpsConnection();
  const [filter, setFilter] = useState<VehicleFilter>({ tab: "all", page: 1 });
  const deferred = useDeferredValue(filter);
  const list = useQuery({
    queryKey: [...KEY, "vehicles", deferred],
    queryFn: () => fleetApi.vehicles(deferred),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });

  const [editing, setEditing] = useState<VehicleRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const stores = useQuery({ queryKey: [...KEY, "store-options"], queryFn: () => fleetApi.storeOptions(), staleTime: 300_000 });

  const [retiring, setRetiring] = useState<VehicleRow | null>(null);
  const [retire, setRetire] = useState<{ reason: RetireReason | ""; note: string }>({ reason: "", note: "" });

  const refresh = async (message: string) => {
    toast(message, "success");
    await qc.invalidateQueries({ queryKey: KEY });
  };

  const save = useMutation({
    mutationFn: async () => {
      const input = toInput(form);
      if (editing === "new") return fleetApi.createVehicle(input);
      const row = editing as VehicleRow;
      const before = toInput(fromRow(row));
      const patch: Partial<VehicleInput> = {};
      (Object.keys(input) as (keyof VehicleInput)[]).forEach((key) => {
        if (input[key] !== undefined && JSON.stringify(input[key]) !== JSON.stringify(before[key] ?? null)) {
          (patch as Record<string, unknown>)[key] = input[key];
        }
      });
      if (!Object.keys(patch).length) throw new Error("Nothing changed");
      return fleetApi.updateVehicle(row.id, { ...patch, updatedAt: row.updatedAt });
    },
    onSuccess: async (v) => {
      const msg = editing === "new" ? `${v.registration} added to the fleet` : `${v.registration} updated`;
      setEditing(null);
      await refresh(msg);
    },
    onError: (err) => setServerError(errorText(err)),
  });

  const retireMut = useMutation({
    mutationFn: () => fleetApi.retireVehicle(retiring!.id, { reason: retire.reason as RetireReason, note: retire.note.trim() }),
    onSuccess: async (v) => {
      setRetiring(null);
      await refresh(`${v.registration} retired — it can no longer be assigned`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const isNew = editing === "new";
  const errors = touched ? validate(form, isNew) : {};
  const open = (row: VehicleRow | "new") => {
    setForm(row === "new" ? { ...EMPTY, homeStoreId: filter.storeId ?? "" } : fromRow(row));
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
  const setType = (type: VehicleType) => {
    const fuels = FUEL_FOR_TYPE[type];
    setForm({ ...form, type, fuelType: fuels.includes(form.fuelType) ? form.fuelType : fuels[0]! });
  };
  const retireError = !retire.reason ? "Choose a reason" : retire.note.trim().length < 5 ? "Add a note (at least 5 characters)" : null;

  const k = list.data?.kpis;
  const tab = filter.tab ?? "all";
  const filtered = !!(filter.q || filter.storeId);
  const editingRow = editing && editing !== "new" ? editing : null;

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Delivery fleet</div>
          <div className={base.sub}>Vehicles by home dark store. E-autos, vans and cars run multi-stop bulk batches; bikes and cycles take single orders.</div>
        </div>
        {can("vehicles", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Add vehicle
          </Button>
        ) : null}
      </div>
      <LiveBar
        connected={connected}
        updatedAt={list.dataUpdatedAt}
        hint={connected ? "Updates as soon as a vehicle is added, edited, retired, or assigned." : "Socket reconnecting — refreshing on a short timer."}
      />

      <KpiStrip
        moduleId="vehicles"
        kpis={[
          { label: "Vehicles", value: String(k?.vehicles ?? "—") },
          { label: "Bulk capable", value: String(k?.bulk ?? "—") },
          { label: "Single-order", value: String(k?.single ?? "—") },
          { label: "In service", value: String(k?.inService ?? "—") },
          { label: "Documents due", value: String(k?.documentsDue ?? "—"), color: k?.documentsDue ? "var(--amber-tx)" : undefined },
          { label: "Retired", value: String(k?.retired ?? "—") },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={(t) => setFilter({ ...filter, tab: t, page: 1 })} />

      <div className={base.filters}>
        <div className={styles.search}>
          <Input value={filter.q ?? ""} onChange={(e) => setFilter({ ...filter, q: e.target.value, page: 1 })} placeholder="Search registration, code, operator or store" aria-label="Search" />
        </div>
        <Select value={filter.storeId ?? ""} onChange={(storeId) => setFilter({ ...filter, storeId, page: 1 })}>
          <option value="">All dark stores</option>
          {(stores.data ?? []).map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.code})
            </option>
          ))}
        </Select>
      </div>

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Mode</th>
              <th>Home dark store</th>
              <th>Capacity</th>
              <th>Operator</th>
              <th>Trips today</th>
              <th>Documents</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>Loading vehicles…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load vehicles")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !list.data?.rows.length ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>{filtered ? "No vehicles match these filters." : tab === "all" ? "No vehicles yet. Add the first one." : "Nothing in this view."}</div>
                </td>
              </tr>
            ) : (
              list.data.rows.map((v) => (
                <tr key={v.id}>
                  <td>
                    <div>{v.registration}</div>
                    <div className={base.muted}>
                      {v.type} · {v.fuelType} · {v.code}
                    </div>
                  </td>
                  <td>{v.mode === "bulk" ? "Bulk" : "Single"}</td>
                  <td>{v.homeStore ? `${v.homeStore.name} (${v.homeStore.code})` : <span className={base.muted}>Not set</span>}</td>
                  <td className={styles.num}>
                    {v.capacityBags != null ? `${v.capacityBags} bags` : "—"}
                    {v.capacityKg != null ? <div className={base.muted}>{v.capacityKg} kg</div> : null}
                  </td>
                  <td>{v.operator?.name || <span className={base.muted}>Unassigned</span>}</td>
                  <td className={styles.num}>
                    {v.tripsToday}
                    {v.activeBatch ? <div className={base.muted}>On {v.activeBatch}</div> : null}
                  </td>
                  <td>
                    {v.type === "Bicycle" ? (
                      <span className={base.muted}>Not required</span>
                    ) : v.documents.expired ? (
                      <Badge label="Expired" tone="red" />
                    ) : v.documents.expiringSoon ? (
                      <Badge label="Due in 30 days" tone="amber" />
                    ) : (
                      <Badge label="Valid" tone="green" />
                    )}
                    {v.documents.insuranceValidTill ? <div className={base.muted}>Insurance till {v.documents.insuranceValidTill}</div> : null}
                  </td>
                  <td>
                    <Badge label={v.status.label} tone={v.status.tone} />
                    {v.status.key === "retired" && v.retiredReason ? <div className={base.muted}>{v.retiredReason}</div> : null}
                  </td>
                  <td>
                    {v.status.key !== "retired" && (canEdit || canRetire) ? (
                      <div className={base.rowActions}>
                        {canEdit ? (
                          <Button size="sm" variant="secondary" onClick={() => open(v)}>
                            Edit
                          </Button>
                        ) : null}
                        {canRetire ? (
                          <Button
                            size="sm"
                            variant="danger"
                            disabled={!!v.activeBatch}
                            title={v.activeBatch ? `On batch ${v.activeBatch}` : undefined}
                            onClick={() => {
                              setRetire({ reason: "", note: "" });
                              setRetiring(v);
                            }}
                          >
                            Retire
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
      {list.data ? <Pager page={list.data.page} limit={list.data.limit} total={list.data.total} onPage={(page) => setFilter({ ...filter, page })} /> : null}

      <Dialog
        open={editing !== null}
        onOpenChange={(o) => !o && !save.isPending && setEditing(null)}
        title={isNew ? "Add vehicle" : `Edit ${editingRow?.registration ?? "vehicle"}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending}>
              {isNew ? "Add vehicle" : "Save changes"}
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        {editingRow?.activeBatch ? (
          <div className={styles.banner}>On batch {editingRow.activeBatch} — registration, store, type and capacity are locked until it completes.</div>
        ) : null}
        <div className={styles.formGrid}>
          <Field label="Vehicle type">
            <Select value={form.type} onChange={(t) => setType(t as VehicleType)}>
              {VEHICLE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                  {BULK_TYPES.has(t) ? " · bulk" : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Fuel" error={errors.fuelType}>
            <Select value={form.fuelType} onChange={(fuelType) => setForm({ ...form, fuelType: fuelType as FuelType })} invalid={!!errors.fuelType}>
              {FUEL_FOR_TYPE[form.type].map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={form.type === "Bicycle" ? "Registration (optional)" : "Registration number"} error={errors.registration}>
            <Input
              value={form.registration}
              onChange={(e) => setForm({ ...form, registration: e.target.value.toUpperCase() })}
              placeholder="TN09AB1234"
              maxLength={14}
              aria-invalid={!!errors.registration || undefined}
            />
          </Field>
          <Field label="Home dark store" error={errors.homeStoreId}>
            <Select value={form.homeStoreId} onChange={(homeStoreId) => setForm({ ...form, homeStoreId })} invalid={!!errors.homeStoreId}>
              <option value="">{stores.isLoading ? "Loading stores…" : "Select a dark store"}</option>
              {(stores.data ?? []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </Select>
          </Field>
          <Field label={BULK_TYPES.has(form.type) ? "Bag capacity" : "Bag capacity (optional)"} error={errors.capacityBags}>
            <Input type="number" min={1} max={200} value={form.capacityBags} onChange={(e) => setForm({ ...form, capacityBags: e.target.value })} placeholder="40" />
          </Field>
          <Field label="Load capacity in kg (optional)" error={errors.capacityKg}>
            <Input type="number" min={1} max={2000} value={form.capacityKg} onChange={(e) => setForm({ ...form, capacityKg: e.target.value })} placeholder="350" />
          </Field>
          {form.type !== "Bicycle" ? (
            <>
              <Field label="RC valid till" error={errors.rcValidTill}>
                <Input type="date" min={isNew ? todayIst() : undefined} value={form.rcValidTill} onChange={(e) => setForm({ ...form, rcValidTill: e.target.value })} />
              </Field>
              <Field label="Insurance valid till" error={errors.insuranceValidTill}>
                <Input type="date" min={isNew ? todayIst() : undefined} value={form.insuranceValidTill} onChange={(e) => setForm({ ...form, insuranceValidTill: e.target.value })} />
              </Field>
              {form.fuelType !== "EV" ? (
                <Field label="PUC valid till (optional)">
                  <Input type="date" value={form.pucValidTill} onChange={(e) => setForm({ ...form, pucValidTill: e.target.value })} />
                </Field>
              ) : null}
            </>
          ) : null}
          <Field label="Odometer (km)" error={errors.odometerKm}>
            <Input type="number" min={0} value={form.odometerKm} onChange={(e) => setForm({ ...form, odometerKm: e.target.value })} placeholder="0" />
          </Field>
          <Field label="Notes" full>
            <textarea className={base.textarea} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={300} placeholder="Body type, charger, anything ops should know" />
          </Field>
        </div>
      </Dialog>

      <ConfirmDialog
        open={retiring !== null}
        onOpenChange={(o) => !o && setRetiring(null)}
        title={`Retire ${retiring?.registration ?? "vehicle"}?`}
        description="A retired vehicle leaves the active fleet: it can't be assigned to batches or operators and can't be edited. Its trip history is kept."
        confirmLabel="Retire vehicle"
        tone="danger"
        isLoading={retireMut.isPending}
        confirmDisabled={!!retireError}
        onConfirm={() => retireMut.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Reason" full>
            <Select value={retire.reason} onChange={(reason) => setRetire({ ...retire, reason: reason as RetireReason })}>
              <option value="">Select a reason</option>
              {Object.entries(RETIRE_REASONS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note" full hint={retireError ?? undefined}>
            <textarea className={base.textarea} value={retire.note} onChange={(e) => setRetire({ ...retire, note: e.target.value })} maxLength={300} placeholder="e.g. Chassis damage after accident on 4 Oct" />
          </Field>
          {retiring?.operator ? <div className={base.muted}>{retiring.operator.name} will be unassigned from this vehicle.</div> : null}
        </div>
      </ConfirmDialog>
    </div>
  );
}
