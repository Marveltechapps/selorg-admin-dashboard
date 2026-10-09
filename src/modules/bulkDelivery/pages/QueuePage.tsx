import { useDeferredValue, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { HOLD_REASONS, KEY, errorText, inr, opsApi, type HoldReason, type PageFilter, type QueueRow, type QueueTab } from "@/modules/bulkDelivery/api";
import { LiveBar, SearchAndStore, TableRows, TextArea, noteError, useDone } from "@/modules/bulkDelivery/opsParts";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { Field, Pager, Select, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: [QueueTab, string][] = [
  ["queued", "Awaiting batch"],
  ["ready", "Packed & ready"],
  ["held", "On hold"],
];
const PRIORITY_TONE = { High: "red", Normal: "amber", Low: "grey" } as const;

export function QueuePage() {
  const toast = useUiStore((s) => s.pushToast);
  const done = useDone();
  const connected = useOpsConnection();
  const { can } = usePermission();
  const canHold = can("bd-queue", "edit");
  const [filter, setFilter] = useState<PageFilter<QueueTab>>({ tab: "queued", page: 1 });
  const deferred = useDeferredValue(filter);
  const list = useQuery({
    queryKey: [...KEY, "queue", deferred],
    queryFn: () => opsApi.queue(deferred),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });

  const [holding, setHolding] = useState<QueueRow | null>(null);
  const [hold, setHold] = useState<{ reason: HoldReason | ""; note: string }>({ reason: "", note: "" });
  const [releasing, setReleasing] = useState<QueueRow | null>(null);

  const holdMut = useMutation({
    mutationFn: () => opsApi.hold(holding!.orderNumber, { reason: hold.reason as HoldReason, note: hold.note.trim() }),
    onSuccess: async (row) => {
      setHolding(null);
      await done(`${row.orderNumber} is on hold — it can't be batched or assigned until released`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const releaseMut = useMutation({
    mutationFn: () => opsApi.release(releasing!.orderNumber),
    onSuccess: async (row) => {
      setReleasing(null);
      await done(`${row.orderNumber} released back to the queue`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const holdError = !hold.reason ? "Choose a reason" : noteError(hold.note);
  const k = list.data?.kpis;
  const tab = filter.tab ?? "queued";

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Bulk order queue</div>
          <div className={base.sub}>B2B orders waiting for a delivery batch. Held orders are kept out of batching and rider assignment.</div>
        </div>
      </div>
      <LiveBar
        connected={connected}
        updatedAt={list.dataUpdatedAt}
        hint={connected ? "Updates as soon as a bulk order is held, released, or batched." : "Socket reconnecting — refreshing on a short timer."}
      />

      <KpiStrip
        moduleId="bd-queue"
        kpis={[
          { label: "Awaiting batch", value: String(k?.queued ?? "—") },
          { label: "Packed & ready", value: String(k?.ready ?? "—") },
          { label: "On hold", value: String(k?.held ?? "—"), color: k?.held ? "var(--amber-tx)" : undefined },
          { label: "On batches", value: String(k?.batched ?? "—") },
          { label: "Queue value", value: k ? inr(k.value) : "—" },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={(t) => setFilter({ ...filter, tab: t, page: 1 })} />
      <SearchAndStore q={filter.q} storeId={filter.storeId} placeholder="Search order number or client" onChange={(p) => setFilter({ ...filter, ...p, page: 1 })} />

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Order</th>
              <th>Dark store</th>
              <th>Delivery</th>
              <th>Load</th>
              <th>Value</th>
              <th>Stage</th>
              <th>{tab === "held" ? "Hold" : "Priority"}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <TableRows query={list} cols={8} noun="the queue" empty={filter.q || filter.storeId ? "No orders match these filters." : tab === "held" ? "No orders on hold." : "The queue is clear."}>
              {(data) =>
                data.rows.map((o) => (
                  <tr key={o.orderNumber}>
                    <td>
                      <div>{o.orderNumber}</div>
                      <div className={base.muted}>{o.client}</div>
                    </td>
                    <td>{o.store ? o.store.code : <span className={base.muted}>—</span>}</td>
                    <td>
                      {o.deliveryDate ?? "—"}
                      <div className={base.muted}>{o.slot}</div>
                    </td>
                    <td className={styles.num}>
                      {o.bags} bags
                      <div className={base.muted}>
                        {o.units} units · {o.lines} lines
                      </div>
                    </td>
                    <td className={styles.num}>{inr(o.value)}</td>
                    <td>
                      <Badge label={o.stageLabel} tone={o.packed ? "green" : "grey"} />
                    </td>
                    <td>
                      {o.hold ? (
                        <>
                          <Badge label={o.hold.label} tone="amber" />
                          <div className={base.muted}>{o.hold.note}</div>
                        </>
                      ) : (
                        <Badge label={o.priority} tone={PRIORITY_TONE[o.priority]} />
                      )}
                    </td>
                    <td>
                      {canHold ? (
                        <div className={base.rowActions}>
                          {o.hold ? (
                            <Button size="sm" variant="secondary" onClick={() => setReleasing(o)}>
                              Release
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setHold({ reason: "", note: "" });
                                setHolding(o);
                              }}
                            >
                              Hold
                            </Button>
                          )}
                        </div>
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

      <ConfirmDialog
        open={holding !== null}
        onOpenChange={(o) => !o && setHolding(null)}
        title={`Hold ${holding?.orderNumber ?? "order"}?`}
        description="A held order stays in the queue but can't be added to a batch, assigned a rider or moved forward until it is released."
        confirmLabel="Hold order"
        tone="danger"
        isLoading={holdMut.isPending}
        confirmDisabled={!!holdError}
        onConfirm={() => holdMut.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Reason" full>
            <Select value={hold.reason} onChange={(reason) => setHold({ ...hold, reason: reason as HoldReason })}>
              <option value="">Select a reason</option>
              {Object.entries(HOLD_REASONS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note" full hint={holdError ?? undefined}>
            <TextArea value={hold.note} onChange={(note) => setHold({ ...hold, note })} placeholder="e.g. Awaiting credit approval from finance" />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={releasing !== null}
        onOpenChange={(o) => !o && setReleasing(null)}
        title={`Release ${releasing?.orderNumber ?? "order"}?`}
        description={`It goes back to the queue and can be batched again. Held for: ${releasing?.hold?.label ?? ""} — ${releasing?.hold?.note ?? ""}`}
        confirmLabel="Release hold"
        isLoading={releaseMut.isPending}
        onConfirm={() => releaseMut.mutate()}
      />
    </div>
  );
}
