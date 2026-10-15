import { useDeferredValue, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import {
  BULK_SLOTS,
  KEY,
  RESOLUTIONS,
  addDaysIst,
  errorText,
  opsApi,
  todayIst,
  type ExceptionRow,
  type ExceptionTab,
  type PageFilter,
  type Resolution,
} from "@/modules/bulkDelivery/api";
import { LiveBar, SearchAndStore, TableRows, TextArea, noteError, useDone } from "@/modules/bulkDelivery/opsParts";
import { Field, Pager, Select, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: [ExceptionTab, string][] = [
  ["open", "Open"],
  ["closed", "Resolved & rescheduled"],
];
const RESCHEDULE_DAYS = 14;

const age = (m: number | null) => (m == null ? "" : m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.floor(m / 1440)} d`);
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function ExceptionsPage() {
  const toast = useUiStore((s) => s.pushToast);
  const done = useDone();
  const { can } = usePermission();
  const canAct = can("bd-exceptions", "edit");
  const connected = useOpsConnection();
  const [filter, setFilter] = useState<PageFilter<ExceptionTab>>({ tab: "open", page: 1 });
  const deferred = useDeferredValue(filter);
  const list = useQuery({
    queryKey: [...KEY, "exceptions", deferred],
    queryFn: () => opsApi.exceptions(deferred),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });

  const [resolving, setResolving] = useState<ExceptionRow | null>(null);
  const [resolution, setResolution] = useState<{ code: Resolution | ""; note: string }>({ code: "", note: "" });
  const [rescheduling, setRescheduling] = useState<ExceptionRow | null>(null);
  const [slot, setSlot] = useState({ date: "", slot: "", note: "" });

  const resolve = useMutation({
    mutationFn: () => opsApi.resolve(resolving!.exceptionId, { resolution: resolution.code as Resolution, note: resolution.note.trim() }),
    onSuccess: async (e) => {
      setResolving(null);
      await done(`${e.exceptionId} resolved — ${e.resolution?.label ?? ""}`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const reschedule = useMutation({
    mutationFn: () => opsApi.reschedule(rescheduling!.exceptionId, { deliveryDate: slot.date, slot: slot.slot, note: slot.note.trim() || undefined }),
    onSuccess: async (e) => {
      setRescheduling(null);
      await done(`${e.orderNumber} rescheduled to ${e.reschedule?.deliveryDate} ${e.reschedule?.slot}${e.customerNotified ? " — client notified" : ""}; it's back in the queue`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const resolveError = !resolution.code ? "Choose how it was resolved" : noteError(resolution.note);
  const maxDate = addDaysIst(RESCHEDULE_DAYS);
  const dateError = !slot.date ? "Choose a date" : slot.date < todayIst() ? "Date is in the past" : slot.date > maxDate ? `Reschedule within ${RESCHEDULE_DAYS} days` : null;
  const rescheduleError = dateError ?? (!slot.slot ? "Choose a slot" : null);
  const k = list.data?.kpis;
  const tab = filter.tab ?? "open";

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Delivery exceptions</div>
          <div className={base.sub}>Failed bulk drops reported by drivers or dispatch. Resolve them, or reschedule the order back into the queue.</div>
        </div>
      </div>
      <LiveBar
        connected={connected}
        updatedAt={list.dataUpdatedAt}
        hint={connected ? "Updates as soon as a drop is failed, resolved, or rescheduled." : "Socket reconnecting — refreshing on a short timer."}
      />

      <KpiStrip
        moduleId="bd-exceptions"
        kpis={[
          { label: "Open", value: String(k?.open ?? "—"), color: k?.open ? "var(--red-tx)" : undefined },
          { label: "Oldest open", value: k?.oldestOpenMinutes != null ? age(k.oldestOpenMinutes) : "—" },
          { label: "Resolved today", value: String(k?.resolvedToday ?? "—") },
          { label: "Rescheduled today", value: String(k?.rescheduledToday ?? "—") },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={(t) => setFilter({ ...filter, tab: t, page: 1 })} />
      <SearchAndStore withStore={false} q={filter.q} placeholder="Search exception, order, client, batch or driver" onChange={(p) => setFilter({ ...filter, ...p, page: 1 })} />

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Exception</th>
              <th>Order</th>
              <th>Reason</th>
              <th>Run</th>
              <th>{tab === "open" ? "Open for" : "Outcome"}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <TableRows query={list} cols={6} noun="exceptions" empty={tab === "open" ? "No open exceptions." : "Nothing closed yet."}>
              {(data) =>
                data.rows.map((e) => (
                  <tr key={e.exceptionId}>
                    <td>
                      {e.exceptionId}
                      <div className={base.muted}>
                        {when(e.reportedAt)} · {e.reportedBy}
                      </div>
                    </td>
                    <td>
                      {e.orderNumber}
                      <div className={base.muted}>{e.client}</div>
                    </td>
                    <td>
                      <Badge label={e.typeLabel} tone="red" />
                      <div className={base.muted}>{e.note}</div>
                    </td>
                    <td>
                      {e.batchId}
                      <div className={base.muted}>{e.driver}</div>
                    </td>
                    <td>
                      {e.status === "open" ? (
                        age(e.ageMinutes)
                      ) : e.status === "resolved" ? (
                        <>
                          <Badge label={e.resolution?.label ?? "Resolved"} tone="green" />
                          <div className={base.muted}>
                            {e.resolution?.note} · {e.resolution ? when(e.resolution.at) : ""}
                          </div>
                        </>
                      ) : (
                        <>
                          <Badge label={`Rescheduled ${e.reschedule?.deliveryDate ?? ""}`} tone="blue" />
                          <div className={base.muted}>
                            {e.reschedule?.slot} · {e.reschedule ? when(e.reschedule.at) : ""}
                          </div>
                        </>
                      )}
                    </td>
                    <td>
                      {canAct && e.status === "open" ? (
                        <div className={base.rowActions}>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setResolution({ code: "", note: "" });
                              setResolving(e);
                            }}
                          >
                            Resolve
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setSlot({ date: addDaysIst(1), slot: "", note: "" });
                              setRescheduling(e);
                            }}
                          >
                            Reschedule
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
        open={resolving !== null}
        onOpenChange={(o) => !o && setResolving(null)}
        title={`Resolve ${resolving?.exceptionId ?? "exception"}?`}
        description={`${resolving?.orderNumber ?? ""} · ${resolving?.typeLabel ?? ""}. The outcome is recorded on the order and the exception closes.`}
        confirmLabel="Resolve"
        isLoading={resolve.isPending}
        confirmDisabled={!!resolveError}
        onConfirm={() => resolve.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Outcome" full>
            <Select value={resolution.code} onChange={(code) => setResolution({ ...resolution, code: code as Resolution })}>
              <option value="">Select an outcome</option>
              {Object.entries(RESOLUTIONS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note" full hint={resolveError ?? undefined}>
            <TextArea value={resolution.note} onChange={(note) => setResolution({ ...resolution, note })} placeholder="What was agreed or done" />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={rescheduling !== null}
        onOpenChange={(o) => !o && setRescheduling(null)}
        title={`Reschedule ${rescheduling?.orderNumber ?? "order"}?`}
        description="The order goes back to the queue for the new date and slot, comes off its current run, and the client is notified."
        confirmLabel="Reschedule"
        isLoading={reschedule.isPending}
        confirmDisabled={!!rescheduleError}
        onConfirm={() => reschedule.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="New date" error={dateError ?? undefined}>
            <Input type="date" min={todayIst()} max={maxDate} value={slot.date} onChange={(e) => setSlot({ ...slot, date: e.target.value })} />
          </Field>
          <Field label="Slot">
            <Select value={slot.slot} onChange={(v) => setSlot({ ...slot, slot: v })}>
              <option value="">Select a slot</option>
              {BULK_SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note (optional)" full>
            <TextArea value={slot.note} onChange={(note) => setSlot({ ...slot, note })} placeholder="e.g. Client asked for Thursday morning" />
          </Field>
        </div>
      </ConfirmDialog>
    </div>
  );
}
