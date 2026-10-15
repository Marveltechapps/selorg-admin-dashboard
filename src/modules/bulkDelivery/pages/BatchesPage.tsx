import { useDeferredValue, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { KEY, errorText, opsApi, type BatchRow, type BatchTab, type PageFilter } from "@/modules/bulkDelivery/api";
import { SearchAndStore, TableRows, TextArea, useDone, useStoreOptions } from "@/modules/bulkDelivery/opsParts";
import { Field, Pager, Select, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: [BatchTab, string][] = [
  ["planned", "Planned"],
  ["active", "On the road"],
  ["completed", "Completed"],
];
const MAX_ORDERS = 30;

interface Form {
  storeId: string;
  vehicleId: string;
  operatorId: string;
  orderNumbers: string[];
  notes: string;
}
const EMPTY: Form = { storeId: "", vehicleId: "", operatorId: "", orderNumbers: [], notes: "" };

export function BatchesPage() {
  const toast = useUiStore((s) => s.pushToast);
  const done = useDone();
  const { can } = usePermission();
  const [filter, setFilter] = useState<PageFilter<BatchTab>>({ tab: "planned", page: 1 });
  const deferred = useDeferredValue(filter);
  const list = useQuery({ queryKey: [...KEY, "batches", deferred], queryFn: () => opsApi.batches(deferred), refetchInterval: 30_000 });

  const [editing, setEditing] = useState<BatchRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<BatchRow | null>(null);
  const editingRow = editing && editing !== "new" ? editing : null;
  const stores = useStoreOptions(editing === "new");
  const options = useQuery({
    queryKey: [...KEY, "batch-options", form.storeId, editingRow?.batchId],
    queryFn: () => opsApi.batchOptions(form.storeId, editingRow?.batchId),
    enabled: editing !== null && !!form.storeId,
  });

  /** Orders already on the batch being edited are not in the queue, so they are merged in. */
  const choices = useMemo(() => {
    const queue = options.data?.orders ?? [];
    const own = (editingRow?.orders ?? []).map((o) => ({ orderNumber: o.orderNumber, client: o.client, bags: o.bags, units: o.units, deliveryDate: null as string | null, slot: "", stageLabel: "On this batch", packed: true }));
    return [...own, ...queue.filter((q) => !own.some((o) => o.orderNumber === q.orderNumber))];
  }, [options.data, editingRow]);
  const vehicle = options.data?.vehicles.find((v) => v.id === form.vehicleId);
  const bags = choices.filter((c) => form.orderNumbers.includes(c.orderNumber)).reduce((s, c) => s + c.bags, 0);

  const errors: Partial<Record<keyof Form, string>> = {};
  if (touched) {
    if (!form.storeId) errors.storeId = "Choose a dark store";
    if (!form.vehicleId) errors.vehicleId = "Choose a vehicle";
    if (!form.operatorId) errors.operatorId = "Choose an operator";
    if (!form.orderNumbers.length) errors.orderNumbers = "Add at least one order";
    else if (form.orderNumbers.length > MAX_ORDERS) errors.orderNumbers = `At most ${MAX_ORDERS} orders per batch`;
    else if (vehicle?.capacityBags && bags > vehicle.capacityBags) errors.orderNumbers = `${bags} bags won't fit ${vehicle.registration} (${vehicle.capacityBags})`;
  }

  const save = useMutation({
    mutationFn: async () => {
      const notes = form.notes.trim();
      if (editing === "new") return opsApi.createBatch({ ...form, notes: notes || undefined });
      const row = editing as BatchRow;
      const patch: Record<string, unknown> = {};
      if (form.vehicleId !== row.vehicle.id) patch.vehicleId = form.vehicleId;
      if (form.operatorId !== row.operator.id) patch.operatorId = form.operatorId;
      if (form.orderNumbers.join() !== row.orders.map((o) => o.orderNumber).join()) patch.orderNumbers = form.orderNumbers;
      if (notes !== row.notes) patch.notes = notes;
      if (!Object.keys(patch).length) throw new Error("Nothing changed");
      return opsApi.updateBatch(row.batchId, { ...patch, updatedAt: row.updatedAt });
    },
    onSuccess: async (b) => {
      const isNew = editing === "new";
      setEditing(null);
      await done(isNew ? `${b.batchId} created with ${b.totals.stops} orders` : `${b.batchId} updated${b.route?.status === "draft" && b.route.publishedVersion ? ` — publish route v${b.route.version} to update the driver` : ""}`);
    },
    onError: (err) => setServerError(errorText(err)),
  });
  const del = useMutation({
    mutationFn: () => opsApi.deleteBatch(deleting!.batchId),
    onSuccess: async (r) => {
      setDeleting(null);
      await done(`${r.batchId} deleted — ${r.releasedOrders} orders back in the queue`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const open = (row: BatchRow | "new") => {
    setForm(
      row === "new"
        ? { ...EMPTY, storeId: filter.storeId ?? "" }
        : { storeId: row.store.id, vehicleId: row.vehicle.id, operatorId: row.operator.id, orderNumbers: row.orders.map((o) => o.orderNumber), notes: row.notes },
    );
    setTouched(false);
    setServerError(null);
    setEditing(row);
  };
  const submit = () => {
    setTouched(true);
    setServerError(null);
    const invalid = !form.storeId || !form.vehicleId || !form.operatorId || !form.orderNumbers.length || form.orderNumbers.length > MAX_ORDERS || (vehicle?.capacityBags != null && bags > vehicle.capacityBags);
    if (!invalid) save.mutate();
  };
  const toggle = (n: string) =>
    setForm({ ...form, orderNumbers: form.orderNumbers.includes(n) ? form.orderNumbers.filter((x) => x !== n) : [...form.orderNumbers, n] });

  const k = list.data?.kpis;
  const tab = filter.tab ?? "planned";

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Delivery batches</div>
          <div className={base.sub}>Group open orders at a dark store onto one rider. Confirm the load, then send the batch out so the stops can be closed.</div>
        </div>
        {can("bd-batches", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Create batch
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="bd-batches"
        kpis={[
          { label: "Planned", value: String(k?.planned ?? "—") },
          { label: "On the road", value: String(k?.active ?? "—") },
          { label: "Completed today", value: String(k?.completedToday ?? "—") },
          { label: "Orders on batches", value: String(k?.ordersOnBatches ?? "—") },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={(t) => setFilter({ ...filter, tab: t, page: 1 })} />
      <SearchAndStore q={filter.q} storeId={filter.storeId} placeholder="Search batch, vehicle, operator or order" onChange={(p) => setFilter({ ...filter, ...p, page: 1 })} />

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Vehicle & operator</th>
              <th>Orders</th>
              <th>Load</th>
              <th>Route</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <TableRows query={list} cols={7} noun="batches" empty={filter.q || filter.storeId ? "No batches match these filters." : tab === "planned" ? "No planned batches. Create one from the queue." : "Nothing in this view."}>
              {(data) =>
                data.rows.map((b) => (
                  <tr key={b.batchId}>
                    <td>
                      <div>{b.batchId}</div>
                      <div className={base.muted}>{b.store.code}</div>
                    </td>
                    <td>
                      {b.vehicle.registration}
                      <div className={base.muted}>{b.operator.name}</div>
                    </td>
                    <td>
                      {b.totals.stops} orders
                      <div className={base.muted}>{b.orders.slice(0, 3).map((o) => o.orderNumber).join(", ")}{b.orders.length > 3 ? ` +${b.orders.length - 3}` : ""}</div>
                    </td>
                    <td className={styles.num}>
                      {b.totals.bags} bags
                      <div className={base.muted}>{b.totals.units} units</div>
                    </td>
                    <td>
                      {b.route ? (
                        <>
                          {b.route.routeId}
                          <div className={base.muted}>{b.route.status === "published" ? `v${b.route.version} live` : `Draft v${b.route.version}`}</div>
                        </>
                      ) : (
                        <span className={base.muted}>Not planned</span>
                      )}
                    </td>
                    <td>
                      <Badge label={b.status.label} tone={b.status.tone} />
                      {tab !== "planned" ? <div className={base.muted}>{b.totals.delivered} delivered · {b.totals.failed} failed</div> : null}
                    </td>
                    <td>
                      {!b.locked ? (
                        <div className={base.rowActions}>
                          {can("bd-batches", "edit") ? (
                            <Button size="sm" variant="secondary" onClick={() => open(b)}>
                              Edit
                            </Button>
                          ) : null}
                          {can("bd-batches", "delete") ? (
                            <Button size="sm" variant="danger" onClick={() => setDeleting(b)}>
                              Delete
                            </Button>
                          ) : null}
                        </div>
                      ) : b.load ? (
                        <span className={base.muted}>Loaded</span>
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
        title={editingRow ? `Edit ${editingRow.batchId}` : "Create batch"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending}>
              {editingRow ? "Save changes" : "Create batch"}
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        {editingRow?.route?.status === "published" ? (
          <div className={styles.banner}>Route {editingRow.route.routeId} v{editingRow.route.version} is live. Changing orders, vehicle or operator opens v{editingRow.route.version + 1} as a draft to publish again.</div>
        ) : null}
        <div className={styles.formGrid}>
          <Field label="Dark store" error={errors.storeId}>
            {editingRow ? (
              <div>
                {editingRow.store.name} ({editingRow.store.code})
              </div>
            ) : (
              <Select value={form.storeId} onChange={(storeId) => setForm({ ...EMPTY, storeId })} invalid={!!errors.storeId}>
                <option value="">{stores.isLoading ? "Loading stores…" : "Select a dark store"}</option>
                {(stores.data ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Vehicle" error={errors.vehicleId}>
            <Select value={form.vehicleId} onChange={(vehicleId) => setForm({ ...form, vehicleId })} invalid={!!errors.vehicleId}>
              <option value="">{!form.storeId ? "Choose a store first" : options.isLoading ? "Loading…" : "Select a vehicle"}</option>
              {(options.data?.vehicles ?? []).map((v) => (
                <option key={v.id} value={v.id} disabled={!!v.busy}>
                  {v.registration} · {v.type}
                  {v.capacityBags ? ` · ${v.capacityBags} bags` : ""}
                  {v.busy ? ` · on ${v.busy}` : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Rider" error={errors.operatorId}>
            <Select value={form.operatorId} onChange={(operatorId) => setForm({ ...form, operatorId })} invalid={!!errors.operatorId}>
              <option value="">{!form.storeId ? "Choose a store first" : "Select a rider"}</option>
              {(options.data?.operators ?? []).map((o) => (
                <option key={o.id} value={o.id} disabled={!!o.unavailable}>
                  {o.name}
                  {o.shift ? ` · ${o.shift}` : ""}
                  {o.unavailable ? ` · ${o.unavailable}` : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Load" hint={vehicle?.capacityBags ? `${bags} of ${vehicle.capacityBags} bags` : `${bags} bags`}>
            <div>{form.orderNumbers.length} orders selected</div>
          </Field>
          <Field label="Orders" full error={errors.orderNumbers}>
            {!form.storeId ? (
              <div className={base.muted}>Choose a dark store to see its queue.</div>
            ) : !choices.length ? (
              <div className={base.muted}>{options.isLoading ? "Loading queue…" : "No unbatched orders at this store."}</div>
            ) : (
              <div className={base.tableWrap} style={{ maxHeight: 260, overflowY: "auto" }}>
                <table className={base.table}>
                  <tbody>
                    {choices.map((c) => (
                      <tr key={c.orderNumber}>
                        <td>
                          <input type="checkbox" checked={form.orderNumbers.includes(c.orderNumber)} onChange={() => toggle(c.orderNumber)} aria-label={`Select ${c.orderNumber}`} />
                        </td>
                        <td>
                          {c.orderNumber}
                          <div className={base.muted}>{c.client}</div>
                        </td>
                        <td>
                          {c.deliveryDate ?? ""} <span className={base.muted}>{c.slot}</span>
                        </td>
                        <td className={styles.num}>{c.bags} bags</td>
                        <td>
                          <Badge label={c.stageLabel} tone={c.packed ? "green" : "grey"} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Field>
          <Field label="Notes" full>
            <TextArea value={form.notes} onChange={(notes) => setForm({ ...form, notes })} placeholder="Gate pass, loading bay, anything the operator should know" />
          </Field>
        </div>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.batchId ?? "batch"}?`}
        description={`Its ${deleting?.totals.stops ?? 0} orders go back to the queue and ${deleting?.operator.name ?? "the operator"} is freed.${deleting?.route?.publishedVersion ? " The driver app is told the run is cancelled." : ""} This can't be undone.`}
        confirmLabel="Delete batch"
        tone="danger"
        isLoading={del.isPending}
        onConfirm={() => del.mutate()}
      />
    </div>
  );
}
