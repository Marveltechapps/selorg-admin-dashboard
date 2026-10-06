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
import { AREA_STATUS, errorText, stallNetworkApi, type AreaRow, type AreaStatus, type ListFilter } from "@/modules/stallNetwork/api";
import { Field, Filters, KEY, Select } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

interface Form {
  name: string;
  darkStoreId: string;
  targetStalls: string;
  status: AreaStatus;
  notes: string;
}
const EMPTY: Form = { name: "", darkStoreId: "", targetStalls: "9", status: "active", notes: "" };

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.name.trim().length < 2) e.name = "Area name must be at least 2 characters";
  if (!f.darkStoreId) e.darkStoreId = "Choose the main dark store";
  const t = Number(f.targetStalls);
  if (!Number.isInteger(t) || t < 1 || t > 20) e.targetStalls = "Enter 1 to 20 stalls";
  if (f.notes.length > 300) e.notes = "Notes must be 300 characters or fewer";
  return e;
}

export function StallAreasPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const [filter, setFilter] = useState<ListFilter>({});
  const deferred = useDeferredValue(filter);
  const list = useQuery({ queryKey: [...KEY, "areas", deferred], queryFn: () => stallNetworkApi.areas(deferred), refetchInterval: 60_000 });

  const [editing, setEditing] = useState<AreaRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AreaRow | null>(null);
  const stores = useQuery({ queryKey: [...KEY, "dark-store-options"], queryFn: stallNetworkApi.darkStoreOptions, enabled: editing !== null });

  const errors = touched ? validate(form) : {};
  const done = async (message: string) => {
    toast(message, "success");
    setEditing(null);
    await qc.invalidateQueries({ queryKey: KEY });
  };

  const save = useMutation({
    mutationFn: async () => {
      const body = { name: form.name.trim(), darkStoreId: form.darkStoreId, targetStalls: Number(form.targetStalls), notes: form.notes.trim() };
      if (editing === "new") return stallNetworkApi.createArea(body);
      const row = editing as AreaRow;
      const patch: Record<string, unknown> = { updatedAt: row.updatedAt };
      if (body.name !== row.name) patch.name = body.name;
      if (body.darkStoreId !== row.darkStoreId) patch.darkStoreId = body.darkStoreId;
      if (body.targetStalls !== row.targetStalls) patch.targetStalls = body.targetStalls;
      if (body.notes !== row.notes) patch.notes = body.notes;
      if (form.status !== row.status) patch.status = form.status;
      if (Object.keys(patch).length === 1) throw new Error("Nothing changed");
      return stallNetworkApi.updateArea(row.id, patch);
    },
    onSuccess: (_d) => done(editing === "new" ? `Area ${form.name.trim()} created` : `Area ${form.name.trim()} updated`),
    onError: (err) => setServerError(errorText(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => stallNetworkApi.deleteArea(id),
    onSuccess: async () => {
      toast(`Area ${deleting?.name} deleted`, "success");
      setDeleting(null);
      await qc.invalidateQueries({ queryKey: KEY });
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const open = (row: AreaRow | "new") => {
    setForm(row === "new" ? EMPTY : { name: row.name, darkStoreId: row.darkStoreId, targetStalls: String(row.targetStalls), status: row.status, notes: row.notes });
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

  const k = list.data?.kpis;
  const editingId = editing && editing !== "new" ? editing.id : null;

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Areas &amp; mapping</div>
          <div className={base.sub}>Each area has one main dark store that holds all stock, plus the container stalls that promote it.</div>
        </div>
        {can("stall-areas", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Create area
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="stall-areas"
        kpis={[
          { label: "Areas", value: String(k?.areas ?? "—") },
          { label: "Open stalls", value: String(k?.stalls ?? "—") },
          { label: "Active stalls", value: String(k?.activeStalls ?? "—") },
          { label: "Stall employees", value: String(k?.employees ?? "—") },
          { label: "Areas at target", value: String(k?.complete ?? "—") },
          { label: "Under review", value: String(k?.underReview ?? "—"), color: k?.underReview ? "var(--amber-tx)" : undefined },
        ]}
      />

      <div className={styles.toolbar}>
        <Filters filter={filter} onChange={setFilter} statuses={AREA_STATUS} placeholder="Search area, code or dark store" />
      </div>

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Area</th>
              <th>Main dark store</th>
              <th>Stalls</th>
              <th>Employees</th>
              <th>Today</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={7}>
                  <div className={base.empty}>Loading areas…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={7}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load areas")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !list.data?.rows.length ? (
              <tr>
                <td colSpan={7}>
                  <div className={base.empty}>{filter.q || filter.status ? "No areas match these filters." : "No areas yet. Create one for each main dark store."}</div>
                </td>
              </tr>
            ) : (
              list.data.rows.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div>{a.name}</div>
                    <div className={base.muted}>
                      {a.code}
                      {a.city ? ` · ${a.city}` : ""}
                    </div>
                  </td>
                  <td>{a.darkStore}</td>
                  <td className={styles.num}>
                    <div>
                      {a.stalls.open} / {a.targetStalls}
                    </div>
                    <div className={base.muted}>{a.stalls.active} active</div>
                  </td>
                  <td className={styles.num}>{a.employees}</td>
                  <td className={styles.num}>
                    <div>{a.interactionsToday} customers</div>
                    <div className={base.muted}>
                      {a.ordersToday} ordered · {a.conversionRate}%
                    </div>
                  </td>
                  <td>
                    <Badge label={AREA_STATUS[a.status].label} tone={AREA_STATUS[a.status].tone} />
                  </td>
                  <td>
                    <div className={base.rowActions}>
                      {can("stall-areas", "edit") ? (
                        <Button size="sm" variant="secondary" onClick={() => open(a)}>
                          Edit
                        </Button>
                      ) : null}
                      {can("stall-areas", "delete") ? (
                        <Button size="sm" variant="danger" onClick={() => setDeleting(a)}>
                          Delete
                        </Button>
                      ) : null}
                    </div>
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
        title={editing === "new" ? "Create area" : `Edit ${editing?.code ?? "area"}`}
        description="Map one active dark store as the area's stock-holding store."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending}>
              {editing === "new" ? "Create area" : "Save changes"}
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        <div className={styles.formGrid}>
          <Field label="Area name" error={errors.name} full>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Anna Nagar" maxLength={60} />
          </Field>
          <Field label="Main dark store" error={errors.darkStoreId} hint="Stores already mapped to another area can't be chosen." full>
            <Select value={form.darkStoreId} onChange={(darkStoreId) => setForm({ ...form, darkStoreId })} invalid={!!errors.darkStoreId}>
              <option value="">{stores.isLoading ? "Loading dark stores…" : "Select an active dark store"}</option>
              {(stores.data ?? []).map((s) => {
                const taken = !!s.areaId && s.areaId !== editingId;
                return (
                  <option key={s.id} value={s.id} disabled={taken}>
                    {s.code} · {s.name}
                    {taken ? ` (main store of ${s.areaName})` : ""}
                  </option>
                );
              })}
            </Select>
          </Field>
          <Field label="Target stalls" error={errors.targetStalls} hint="Usually 9 per area">
            <Input type="number" min={1} max={20} value={form.targetStalls} onChange={(e) => setForm({ ...form, targetStalls: e.target.value })} />
          </Field>
          {editing !== "new" ? (
            <Field label="Status">
              <Select value={form.status} onChange={(status) => setForm({ ...form, status: status as AreaStatus })}>
                {Object.entries(AREA_STATUS).map(([v, s]) => (
                  <option key={v} value={v}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
          <Field label="Notes (optional)" error={errors.notes} full>
            <textarea className={base.textarea} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={300} />
          </Field>
        </div>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "area"}?`}
        description="Only empty areas can be deleted. Its dark store becomes available for another area."
        confirmLabel="Delete area"
        tone="danger"
        isLoading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}
