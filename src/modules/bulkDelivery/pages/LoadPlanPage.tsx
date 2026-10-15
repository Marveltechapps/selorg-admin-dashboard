import { useDeferredValue, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { KEY, errorText, opsApi, type LoadRow, type LoadTab, type PageFilter } from "@/modules/bulkDelivery/api";
import { SearchAndStore, TableRows, useDone } from "@/modules/bulkDelivery/opsParts";
import { Pager, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: [LoadTab, string][] = [
  ["to_load", "To load"],
  ["loaded", "Loaded, awaiting departure"],
  ["dispatched", "Dispatched (7 days)"],
];

function blocker(b: LoadRow): string | null {
  if (b.load || b.canConfirm) return null;
  if (b.notReady.length) return `Not ready: ${b.notReady.map((n) => n.orderNumber).join(", ")}`;
  if (!b.vehicleAvailable) return `${b.vehicle.registration} is not available`;
  return "Not ready to load";
}

export function LoadPlanPage() {
  const toast = useUiStore((s) => s.pushToast);
  const done = useDone();
  const { can } = usePermission();
  const canConfirm = can("bulk-dispatch", "edit");
  const [filter, setFilter] = useState<PageFilter<LoadTab>>({ tab: "to_load", page: 1 });
  const deferred = useDeferredValue(filter);
  const list = useQuery({ queryKey: [...KEY, "load-plans", deferred], queryFn: () => opsApi.loadPlans(deferred), refetchInterval: 30_000 });
  const [confirming, setConfirming] = useState<LoadRow | null>(null);
  const [sending, setSending] = useState<LoadRow | null>(null);

  const confirm = useMutation({
    mutationFn: () => opsApi.confirmLoad(confirming!.batchId),
    onSuccess: async (b) => {
      setConfirming(null);
      await done(`${b.batchId} loaded — open Loaded, awaiting departure and send it out`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const send = useMutation({
    mutationFn: () => opsApi.dispatchLoad(sending!.batchId),
    onSuccess: async (b) => {
      setSending(null);
      await done(`${b.batchId} is on the road — its stops are on the run sheet`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const k = list.data?.kpis;
  const tab = filter.tab ?? "to_load";

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Load planning</div>
          <div className={base.sub}>Confirm the bags on each batch, then send it out. Sending it out puts the stops on the run sheet.</div>
        </div>
      </div>

      <KpiStrip
        moduleId="bulk-dispatch"
        kpis={[
          { label: "To load", value: String(k?.toLoad ?? "—") },
          { label: "Loaded, waiting", value: String(k?.loaded ?? "—") },
          { label: "Loaded today", value: String(k?.loadedToday ?? "—") },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={(t) => setFilter({ ...filter, tab: t, page: 1 })} />
      <SearchAndStore withStore={false} q={filter.q} placeholder="Search batch, vehicle, operator or order" onChange={(p) => setFilter({ ...filter, ...p, page: 1 })} />

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Vehicle</th>
              <th>Bags / capacity</th>
              <th>Route</th>
              <th>Readiness</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <TableRows query={list} cols={7} noun="load plans" empty={tab === "to_load" ? "No batches waiting to be loaded." : "Nothing in this view."}>
              {(data) =>
                data.rows.map((b) => {
                  const why = blocker(b);
                  const over = b.capacityBags != null && b.totals.bags > b.capacityBags;
                  return (
                    <tr key={b.batchId}>
                      <td>
                        <div>{b.batchId}</div>
                        <div className={base.muted}>
                          {b.totals.stops} orders · {b.store.code}
                        </div>
                      </td>
                      <td>
                        {b.vehicle.registration}
                        <div className={base.muted}>{b.operator.name}</div>
                      </td>
                      <td className={styles.num}>
                        <span style={over ? { color: "var(--red-tx)" } : undefined}>
                          {b.load?.bags ?? b.totals.bags} / {b.capacityBags ?? "—"}
                        </span>
                        <div className={base.muted}>{b.load?.units ?? b.totals.units} units</div>
                      </td>
                      <td>
                        {b.route ? (
                          <>
                            {b.route.routeId} <Badge label={b.route.status === "published" ? `v${b.route.version} live` : `Draft v${b.route.version}`} tone={b.route.status === "published" ? "green" : "amber"} />
                            <div className={base.muted}>Start {b.route.plannedStart ?? "—"}</div>
                          </>
                        ) : (
                          <span className={base.muted}>No route</span>
                        )}
                      </td>
                      <td>
                        {b.load ? (
                          <span className={base.muted}>
                            Loaded by {b.load.confirmedBy}
                            <br />
                            {new Date(b.load.confirmedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}
                          </span>
                        ) : why ? (
                          <Badge label={why} tone="amber" />
                        ) : (
                          <Badge label="Ready to load" tone="green" />
                        )}
                      </td>
                      <td>
                        <Badge label={b.status.label} tone={b.status.tone} />
                      </td>
                      <td>
                        {canConfirm && !b.load ? (
                          <Button size="sm" variant="primary" disabled={!b.canConfirm} title={why ?? undefined} onClick={() => setConfirming(b)}>
                            Confirm load
                          </Button>
                        ) : null}
                        {canConfirm && b.status.key === "ready" ? (
                          <Button size="sm" variant="primary" onClick={() => setSending(b)}>
                            Send out
                          </Button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })
              }
            </TableRows>
          </tbody>
        </table>
      </div>
      {list.data ? <Pager page={list.data.page} limit={list.data.limit} total={list.data.total} onPage={(page) => setFilter({ ...filter, page })} /> : null}

      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(o) => !o && setConfirming(null)}
        title={`Confirm load for ${confirming?.batchId ?? "batch"}?`}
        description={`${confirming?.totals.bags ?? 0} bags (${confirming?.totals.units ?? 0} units) go on ${confirming?.vehicle.registration ?? ""}. Reserved stock is deducted from ${confirming?.store.code ?? "the store"}, and the batch, its orders and route can no longer be edited.`}
        confirmLabel="Confirm load"
        isLoading={confirm.isPending}
        onConfirm={() => confirm.mutate()}
      />

      <ConfirmDialog
        open={sending !== null}
        onOpenChange={(o) => !o && setSending(null)}
        title={`Send ${sending?.batchId ?? "batch"} out?`}
        description={`${sending?.totals.stops ?? 0} stops on ${sending?.vehicle.registration ?? "the vehicle"} move to the run sheet. ${sending?.operator.name ?? "The rider"} can start the drop.`}
        confirmLabel="Send out"
        isLoading={send.isPending}
        onConfirm={() => send.mutate()}
      />
    </div>
  );
}
