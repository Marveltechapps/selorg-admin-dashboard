import { useDeferredValue, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { FAILURE_REASONS, KEY, errorText, inr, opsApi, type FailureReason, type PageFilter, type StopRow, type StopTab } from "@/modules/bulkDelivery/api";
import { SearchAndStore, TableRows, TextArea, noteError, useDone } from "@/modules/bulkDelivery/opsParts";
import { Field, Pager, Select, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: [StopTab, string][] = [
  ["pending", "Pending"],
  ["delivered", "Delivered"],
  ["failed", "Failed"],
];

export function StopsPage() {
  const toast = useUiStore((s) => s.pushToast);
  const done = useDone();
  const { can } = usePermission();
  const canAct = can("bd-stops", "edit");
  const [filter, setFilter] = useState<PageFilter<StopTab>>({ tab: "pending", page: 1 });
  const deferred = useDeferredValue(filter);
  const list = useQuery({ queryKey: [...KEY, "stops", deferred], queryFn: () => opsApi.stops(deferred), refetchInterval: 20_000 });

  const [delivering, setDelivering] = useState<StopRow | null>(null);
  const [delivery, setDelivery] = useState({ cod: "", note: "" });
  const [failing, setFailing] = useState<StopRow | null>(null);
  const [failure, setFailure] = useState<{ reason: FailureReason | ""; note: string }>({ reason: "", note: "" });

  const deliver = useMutation({
    mutationFn: () =>
      opsApi.deliver(delivering!.batchId, delivering!.stopId, {
        codCollected: delivering!.paymentMode === "cod" && delivering!.codAmount ? Number(delivery.cod) : undefined,
        note: delivery.note.trim() || undefined,
      }),
    onSuccess: async (r) => {
      setDelivering(null);
      await done(`${r.orderNumber} marked delivered`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const fail = useMutation({
    mutationFn: () => opsApi.fail(failing!.batchId, failing!.stopId, { reason: failure.reason as FailureReason, note: failure.note.trim() }),
    onSuccess: async (r) => {
      setFailing(null);
      await done(`${r.orderNumber} marked failed${r.exceptionId ? ` — exception ${r.exceptionId} opened` : ""}`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const codDue = delivering?.paymentMode === "cod" && delivering.codAmount ? delivering.codAmount : null;
  const codError = codDue == null ? null : !delivery.cod.trim() ? `Enter the ₹${codDue} collected` : Math.round(Number(delivery.cod)) !== codDue ? `Must be ₹${codDue}` : null;
  const failError = !failure.reason ? "Choose a reason" : noteError(failure.note);
  const k = list.data?.kpis;
  const tab = filter.tab ?? "pending";

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Run sheet & stops</div>
          <div className={base.sub}>Every drop on today's runs. Confirm a delivery or record a failed drop when the driver reports it by phone.</div>
        </div>
      </div>

      <KpiStrip
        moduleId="bd-stops"
        kpis={[
          { label: "Pending", value: String(k?.pending ?? "—") },
          { label: "Completed today", value: String(k?.deliveredToday ?? "—"), color: "var(--green-tx)" },
          { label: "Failed today", value: String(k?.failedToday ?? "—"), color: k?.failedToday ? "var(--red-tx)" : undefined },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={(t) => setFilter({ ...filter, tab: t, page: 1 })} />
      <SearchAndStore withStore={false} q={filter.q} placeholder="Search order, client or batch" onChange={(p) => setFilter({ ...filter, ...p, page: 1 })}>
        <Select value={filter.batchId ?? ""} onChange={(batchId) => setFilter({ ...filter, batchId, page: 1 })}>
          <option value="">All runs</option>
          {(list.data?.runs ?? []).map((r) => (
            <option key={r.batchId} value={r.batchId}>
              {r.batchId} · {r.vehicle} · {r.operator}
            </option>
          ))}
        </Select>
      </SearchAndStore>

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Stop</th>
              <th>Order</th>
              <th>Address</th>
              <th>Run</th>
              <th>Payment</th>
              <th>{tab === "pending" ? "ETA" : tab === "delivered" ? "Delivered" : "Failed"}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <TableRows query={list} cols={7} noun="stops" empty={tab === "pending" ? "No pending stops on active runs." : "Nothing in this view."}>
              {(data) =>
                data.rows.map((s) => (
                  <tr key={`${s.batchId}-${s.stopId}`}>
                    <td className={styles.num}>
                      #{s.seq}
                      <div className={base.muted}>{s.bags} bags</div>
                    </td>
                    <td>
                      {s.orderNumber}
                      <div className={base.muted}>{s.client}</div>
                    </td>
                    <td>
                      {s.address}
                      {s.phone ? <div className={base.muted}>{s.phone}</div> : null}
                    </td>
                    <td>
                      {s.batchId}
                      <div className={base.muted}>
                        {s.vehicle} · {s.operator}
                      </div>
                    </td>
                    <td>{s.paymentMode === "cod" && s.codAmount ? <Badge label={`COD ${inr(s.codAmount)}`} tone="amber" /> : <Badge label="Prepaid" tone="grey" />}</td>
                    <td>
                      {s.status === "delivered" ? (
                        <>
                          <Badge label={`Delivered ${s.deliveredTime ?? ""}`} tone="green" />
                          {s.deliveryNote ? <div className={base.muted}>{s.deliveryNote}</div> : null}
                        </>
                      ) : s.status === "failed" ? (
                        <>
                          <Badge label={`${s.failureLabel ?? "Failed"} · ${s.failedTime ?? ""}`} tone="red" />
                          <div className={base.muted}>{s.failureNote}</div>
                        </>
                      ) : s.batchStatus === "dispatched" || s.batchStatus === "in_transit" ? (
                        <span>{s.eta != null ? `+${s.eta} min` : "—"}</span>
                      ) : (
                        <span className={base.muted}>Not dispatched yet</span>
                      )}
                    </td>
                    <td>
                      {canAct && s.canAct ? (
                        <div className={base.rowActions}>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setDelivery({ cod: s.codAmount ? String(s.codAmount) : "", note: "" });
                              setDelivering(s);
                            }}
                          >
                            Delivered
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setFailure({ reason: "", note: "" });
                              setFailing(s);
                            }}
                          >
                            Failed
                          </Button>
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
        open={delivering !== null}
        onOpenChange={(o) => !o && setDelivering(null)}
        title={`Mark ${delivering?.orderNumber ?? "stop"} delivered?`}
        description={`Stop #${delivering?.seq ?? ""} on ${delivering?.batchId ?? ""}. The client is notified and the order is closed as delivered.`}
        confirmLabel="Mark delivered"
        isLoading={deliver.isPending}
        confirmDisabled={!!codError}
        onConfirm={() => deliver.mutate()}
      >
        <div className={styles.formGrid}>
          {codDue != null ? (
            <Field label="Cash collected (₹)" error={codError ?? undefined}>
              <Input type="number" min={0} value={delivery.cod} onChange={(e) => setDelivery({ ...delivery, cod: e.target.value })} />
            </Field>
          ) : null}
          <Field label="Note (optional)" full>
            <TextArea value={delivery.note} onChange={(note) => setDelivery({ ...delivery, note })} placeholder="e.g. Received by store manager" />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={failing !== null}
        onOpenChange={(o) => !o && setFailing(null)}
        title={`Mark ${failing?.orderNumber ?? "stop"} failed?`}
        description="The bags return to the store and a delivery exception is opened for follow-up."
        confirmLabel="Mark failed"
        tone="danger"
        isLoading={fail.isPending}
        confirmDisabled={!!failError}
        onConfirm={() => fail.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Reason" full>
            <Select value={failure.reason} onChange={(reason) => setFailure({ ...failure, reason: reason as FailureReason })}>
              <option value="">Select a reason</option>
              {Object.entries(FAILURE_REASONS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note" full hint={failError ?? undefined}>
            <TextArea value={failure.note} onChange={(note) => setFailure({ ...failure, note })} placeholder="What happened at the drop" />
          </Field>
        </div>
      </ConfirmDialog>
    </div>
  );
}
