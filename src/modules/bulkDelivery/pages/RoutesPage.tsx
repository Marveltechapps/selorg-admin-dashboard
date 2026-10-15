import { Fragment, useDeferredValue, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { KEY, errorText, istLocalInput, opsApi, type PageFilter, type RouteRow, type RouteTab } from "@/modules/bulkDelivery/api";
import { SearchAndStore, TableRows, useDone } from "@/modules/bulkDelivery/opsParts";
import { Field, Pager, Select, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: [RouteTab, string][] = [
  ["draft", "Drafts"],
  ["published", "Published"],
  ["completed", "Completed"],
];
const LEAD_DAYS = 7;

interface Form {
  batchId: string;
  plannedStart: string;
  /** Empty = let the server optimise the stop order. */
  sequence: { orderNumber: string; client: string }[];
  manual: boolean;
}

function nextHalfHour() {
  const d = new Date(Date.now() + 60 * 60_000);
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0);
  return istLocalInput(d);
}

function startError(v: string) {
  if (!v) return "Choose a start time";
  const t = new Date(`${v}:00+05:30`).getTime();
  if (Number.isNaN(t)) return "Choose a valid start time";
  if (t < Date.now() - 5 * 60_000) return "Start time is in the past";
  if (t > Date.now() + LEAD_DAYS * 86_400_000) return `Plan at most ${LEAD_DAYS} days ahead`;
  return null;
}

export function RoutesPage() {
  const toast = useUiStore((s) => s.pushToast);
  const done = useDone();
  const { can } = usePermission();
  const canEdit = can("bd-route", "edit");
  const [filter, setFilter] = useState<PageFilter<RouteTab>>({ tab: "draft", page: 1 });
  const deferred = useDeferredValue(filter);
  const list = useQuery({ queryKey: [...KEY, "routes", deferred], queryFn: () => opsApi.routes(deferred), refetchInterval: 30_000 });
  const [expanded, setExpanded] = useState<string | null>(null);

  const [editing, setEditing] = useState<RouteRow | "new" | null>(null);
  const [form, setForm] = useState<Form>({ batchId: "", plannedStart: "", sequence: [], manual: false });
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState<RouteRow | null>(null);
  const editingRow = editing && editing !== "new" ? editing : null;
  const unrouted = list.data?.unrouted ?? [];

  const save = useMutation({
    mutationFn: async () => {
      const sequence = form.manual ? form.sequence.map((s) => s.orderNumber) : undefined;
      if (editing === "new") return opsApi.createRoute({ batchId: form.batchId, plannedStart: form.plannedStart, sequence });
      const row = editing as RouteRow;
      const patch: { plannedStart?: string; sequence?: string[] } = {};
      if (form.plannedStart !== istLocalInput(new Date(row.plannedStartAt))) patch.plannedStart = form.plannedStart;
      const order = form.sequence.map((s) => s.orderNumber);
      if (order.join() !== row.stops.map((s) => s.orderNumber).join()) patch.sequence = order;
      if (!Object.keys(patch).length) throw new Error("Nothing changed");
      return opsApi.updateRoute(row.routeId, { ...patch, updatedAt: row.updatedAt });
    },
    onSuccess: async (r) => {
      const isNew = editing === "new";
      setEditing(null);
      setExpanded(r.routeId);
      await done(
        isNew
          ? `${r.routeId} planned: ${r.totals.stops} stops, ${r.totals.distanceKm} km — publish it to send it to the driver`
          : r.publishedVersion && r.status === "draft"
            ? `${r.routeId} v${r.version} saved as a draft; the driver keeps v${r.publishedVersion} until you publish`
            : `${r.routeId} updated`,
      );
    },
    onError: (err) => setServerError(errorText(err)),
  });
  const publish = useMutation({
    mutationFn: () => opsApi.publishRoute(publishing!.routeId),
    onSuccess: async (r) => {
      setPublishing(null);
      await done(`${r.routeId} v${r.version} sent to ${r.operator}'s driver app`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const open = (row: RouteRow | "new") => {
    if (row === "new") {
      const first = unrouted[0];
      setForm({ batchId: first?.batchId ?? "", plannedStart: nextHalfHour(), sequence: first?.orders ?? [], manual: false });
    } else {
      setForm({ batchId: row.batchId, plannedStart: istLocalInput(new Date(row.plannedStartAt)), sequence: row.stops.map((s) => ({ orderNumber: s.orderNumber, client: s.client })), manual: true });
    }
    setTouched(false);
    setServerError(null);
    setEditing(row);
  };
  const pickBatch = (batchId: string) => setForm({ ...form, batchId, sequence: unrouted.find((b) => b.batchId === batchId)?.orders ?? [] });
  const move = (i: number, d: -1 | 1) => {
    const seq = [...form.sequence];
    const [item] = seq.splice(i, 1);
    seq.splice(i + d, 0, item!);
    setForm({ ...form, sequence: seq });
  };
  const errors = touched ? { batchId: !form.batchId ? "Choose a batch" : undefined, plannedStart: startError(form.plannedStart) ?? undefined } : {};
  const submit = () => {
    setTouched(true);
    setServerError(null);
    if (!form.batchId || startError(form.plannedStart)) return;
    save.mutate();
  };

  const k = list.data?.kpis;
  const tab = filter.tab ?? "draft";

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Route planning</div>
          <div className={base.sub}>Sequence each batch's stops from its dark store. Publishing sends the route to the driver app; later changes become a new version.</div>
        </div>
        {can("bd-route", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Plan route
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="bd-route"
        kpis={[
          { label: "Drafts", value: String(k?.draft ?? "—"), color: k?.draft ? "var(--amber-tx)" : undefined },
          { label: "Published", value: String(k?.published ?? "—") },
          { label: "Batches without a route", value: String(k?.unrouted ?? "—") },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={(t) => setFilter({ ...filter, tab: t, page: 1 })} />
      <SearchAndStore withStore={false} q={filter.q} placeholder="Search route, batch, vehicle or operator" onChange={(p) => setFilter({ ...filter, ...p, page: 1 })} />

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Route</th>
              <th>Batch</th>
              <th>Start → finish</th>
              <th>Stops</th>
              <th>Version</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <TableRows query={list} cols={6} noun="routes" empty={tab === "draft" ? "No draft routes." : "Nothing in this view."}>
              {(data) =>
                data.rows.map((r) => (
                  <Fragment key={r.routeId}>
                    <tr>
                      <td>
                        <div>{r.routeId}</div>
                        <div className={base.muted}>{r.optimised ? "Optimised" : "Manual order"}</div>
                      </td>
                      <td>
                        {r.batchId}
                        <div className={base.muted}>
                          {r.vehicle} · {r.operator}
                        </div>
                      </td>
                      <td>
                        {r.plannedStart} → {r.totals.finish}
                        <div className={base.muted}>{new Date(r.plannedStartAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" })}</div>
                      </td>
                      <td className={styles.num}>
                        {r.totals.stops} stops
                        <div className={base.muted}>{r.totals.distanceKm} km</div>
                      </td>
                      <td>
                        <Badge label={r.statusLabel} tone={r.status === "published" ? "green" : "amber"} />
                        {r.publishedAt ? <div className={base.muted}>by {r.publishedBy}</div> : null}
                      </td>
                      <td>
                        <div className={base.rowActions}>
                          <Button size="sm" variant="ghost" onClick={() => setExpanded(expanded === r.routeId ? null : r.routeId)}>
                            {expanded === r.routeId ? "Hide stops" : "Stops"}
                          </Button>
                          {canEdit && !r.locked ? (
                            <>
                              <Button size="sm" variant="secondary" onClick={() => open(r)}>
                                Edit
                              </Button>
                              {r.status === "draft" ? (
                                <Button size="sm" variant="primary" onClick={() => setPublishing(r)}>
                                  Publish
                                </Button>
                              ) : null}
                            </>
                          ) : r.locked ? (
                            <span className={base.muted}>Locked</span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                    {expanded === r.routeId ? (
                      <tr>
                        <td colSpan={6}>
                          <table className={base.table}>
                            <thead>
                              <tr>
                                <th>#</th>
                                <th>Order</th>
                                <th>Address</th>
                                <th>Bags</th>
                                <th>Leg</th>
                                <th>ETA</th>
                              </tr>
                            </thead>
                            <tbody>
                              {r.stops.map((s) => (
                                <tr key={s.stopId}>
                                  <td>{s.seq}</td>
                                  <td>
                                    {s.orderNumber}
                                    <div className={base.muted}>{s.client}</div>
                                  </td>
                                  <td>{s.address}</td>
                                  <td className={styles.num}>{s.bags}</td>
                                  <td className={styles.num}>{s.legKm} km</td>
                                  <td>{s.eta}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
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
        title={editingRow ? `Edit ${editingRow.routeId}` : "Plan route"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending} disabled={!editingRow && !unrouted.length}>
              {editingRow ? "Save draft" : "Create route"}
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        {!editingRow && !unrouted.length ? (
          <div className={styles.banner}>
            {list.isLoading ? "Loading batches…" : "No batch is waiting for a route. Create one in Delivery Batches; batches already sent out keep their route."}
          </div>
        ) : null}
        {editingRow?.status === "published" ? (
          <div className={styles.banner}>v{editingRow.version} is live on the driver app. Saving creates draft v{editingRow.version + 1}; the driver keeps v{editingRow.version} until you publish it.</div>
        ) : null}
        <div className={styles.formGrid}>
          <Field label="Batch" error={errors.batchId}>
            {editingRow ? (
              <div>{editingRow.batchId}</div>
            ) : (
              <Select value={form.batchId} onChange={pickBatch} invalid={!!errors.batchId}>
                <option value="">Select a batch</option>
                {unrouted.map((b) => (
                  <option key={b.batchId} value={b.batchId}>
                    {b.batchId} · {b.vehicle} · {b.orders.length} orders
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Planned start (IST)" error={errors.plannedStart}>
            <Input type="datetime-local" value={form.plannedStart} min={istLocalInput(new Date())} onChange={(e) => setForm({ ...form, plannedStart: e.target.value })} />
          </Field>
          {!editingRow ? (
            <Field label="Stop order" full>
              <label className={styles.radioRow}>
                <input type="checkbox" checked={!form.manual} onChange={(e) => setForm({ ...form, manual: !e.target.checked })} /> Optimise from the dark store (nearest stop first)
              </label>
            </Field>
          ) : null}
          {form.manual ? (
            <Field label="Sequence" full hint="Use the arrows to reorder stops.">
              <table className={base.table}>
                <tbody>
                  {form.sequence.map((s, i) => (
                    <tr key={s.orderNumber}>
                      <td>{i + 1}</td>
                      <td>
                        {s.orderNumber}
                        <div className={base.muted}>{s.client}</div>
                      </td>
                      <td>
                        <div className={base.rowActions}>
                          <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${s.orderNumber} up`}>
                            ↑
                          </Button>
                          <Button size="sm" variant="ghost" disabled={i === form.sequence.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${s.orderNumber} down`}>
                            ↓
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Field>
          ) : null}
        </div>
      </Dialog>

      <ConfirmDialog
        open={publishing !== null}
        onOpenChange={(o) => !o && setPublishing(null)}
        title={`Publish ${publishing?.routeId ?? "route"} v${publishing?.version ?? ""}?`}
        description={`${publishing?.totals.stops ?? 0} stops, ${publishing?.totals.distanceKm ?? 0} km, starting ${publishing?.plannedStart ?? ""}. ${publishing?.operator ?? "The driver"} gets it in the driver app. Any later edit becomes a new version that has to be published again.`}
        confirmLabel="Publish to driver"
        isLoading={publish.isPending}
        onConfirm={() => publish.mutate()}
      />
    </div>
  );
}
