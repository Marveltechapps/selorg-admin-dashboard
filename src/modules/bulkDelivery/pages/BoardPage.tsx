import { useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { KEY, inr, opsApi, type BoardRun, type QueueRow } from "@/modules/bulkDelivery/api";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import { Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

type Tab = "active" | "queue" | "completed";
const TABS: [Tab, string][] = [
  ["active", "Active batches"],
  ["queue", "Queue"],
  ["completed", "Completed today"],
];
const PRIORITY_TONE = { High: "red", Normal: "amber", Low: "grey" } as const;

export function BoardPage() {
  const connected = useOpsConnection();
  const [tab, setTab] = useState<Tab>("active");
  const [q, setQ] = useState("");
  const board = useQuery({
    queryKey: [...KEY, "overview"],
    queryFn: () => opsApi.overview(),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });

  const needle = q.trim().toLowerCase();
  const k = board.data?.kpis;
  const runs = tab === "completed" ? board.data?.completed : board.data?.active;
  const queue = board.data?.queue;
  const shownRuns = useMemo(
    () => (runs ?? []).filter((r) => !needle || `${r.batchId} ${r.vehicle} ${r.driver} ${r.store} ${r.status.label}`.toLowerCase().includes(needle)),
    [runs, needle],
  );
  const shownQueue = useMemo(
    () => (queue ?? []).filter((r) => !needle || `${r.orderNumber} ${r.client} ${r.store?.code ?? ""} ${r.stageLabel}`.toLowerCase().includes(needle)),
    [queue, needle],
  );

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Bulk delivery board</div>
          <div className={base.sub}>Live batches, the unbatched B2B queue, and batches completed today.</div>
        </div>
      </div>
      <LiveBar
        connected={connected}
        updatedAt={board.data?.asOf ?? board.dataUpdatedAt}
        hint={connected ? "Updates as soon as a batch or bulk order changes." : "Socket reconnecting — refreshing on a short timer."}
      />

      <KpiStrip
        moduleId="bd-overview"
        kpis={[
          { label: "Active batches", value: String(k?.activeBatches ?? "—") },
          { label: "Awaiting batch", value: String(k?.queued ?? "—") },
          { label: "Out for delivery", value: String(k?.outForDelivery ?? "—") },
          { label: "Vehicles en route", value: String(k?.vehiclesEnRoute ?? "—") },
          { label: "Open exceptions", value: String(k?.exceptions ?? "—"), color: k?.exceptions ? "var(--red-tx)" : undefined },
          { label: "Completed today", value: String(k?.completedToday ?? "—") },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <div className={base.filters}>
        <div className={styles.search}>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "queue" ? "Search order or client" : "Search batch, vehicle or driver"} aria-label="Search" />
        </div>
      </div>

      <div className={base.tableWrap}>
        {tab === "queue" ? <QueueTable query={board} rows={shownQueue} filtered={Boolean(needle)} /> : <RunTable query={board} rows={shownRuns} filtered={Boolean(needle)} empty={tab === "completed" ? "No batches completed today." : "No active batches."} />}
      </div>
    </div>
  );
}

function RunTable({
  query,
  rows,
  filtered,
  empty,
}: {
  query: ReturnType<typeof useQuery>;
  rows: BoardRun[];
  filtered: boolean;
  empty: string;
}) {
  return (
    <table className={base.table}>
      <thead>
        <tr>
          <th>Batch</th>
          <th>Vehicle</th>
          <th>Orders</th>
          <th>Delivered</th>
          <th>Driver</th>
          <th>Departed</th>
          <th>ETA</th>
          <th>Status</th>
          <th>Store</th>
        </tr>
      </thead>
      <tbody>
        <Body query={query} cols={9} rows={rows.length} filtered={filtered} empty={empty}>
          {rows.map((r) => (
            <tr key={r.batchId}>
              <td>{r.batchId}</td>
              <td>{r.vehicle}</td>
              <td className={styles.num}>{r.orders}</td>
              <td className={styles.num}>{r.stops}</td>
              <td>{r.driver}</td>
              <td>{r.departed}</td>
              <td>{r.eta}</td>
              <td>
                <Badge label={r.status.label} tone={r.status.tone} />
              </td>
              <td>{r.store}</td>
            </tr>
          ))}
        </Body>
      </tbody>
    </table>
  );
}

function QueueTable({ query, rows, filtered }: { query: ReturnType<typeof useQuery>; rows: QueueRow[]; filtered: boolean }) {
  return (
    <table className={base.table}>
      <thead>
        <tr>
          <th>Order</th>
          <th>Dark store</th>
          <th>Delivery</th>
          <th>Load</th>
          <th>Value</th>
          <th>Stage</th>
          <th>Priority</th>
        </tr>
      </thead>
      <tbody>
        <Body query={query} cols={7} rows={rows.length} filtered={filtered} empty="The queue is clear.">
          {rows.map((o) => (
            <tr key={o.orderNumber}>
              <td>
                <div>{o.orderNumber}</div>
                <div className={base.muted}>{o.client}</div>
              </td>
              <td>{o.store?.code || "—"}</td>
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
                <Badge label={o.priority} tone={PRIORITY_TONE[o.priority]} />
              </td>
            </tr>
          ))}
        </Body>
      </tbody>
    </table>
  );
}

function Body({
  query,
  cols,
  rows,
  filtered,
  empty,
  children,
}: {
  query: { isLoading: boolean; isError: boolean; refetch: () => void };
  cols: number;
  rows: number;
  filtered: boolean;
  empty: string;
  children: ReactNode;
}) {
  if (query.isLoading) {
    return (
      <tr>
        <td colSpan={cols} className={base.muted}>
          Loading…
        </td>
      </tr>
    );
  }
  if (query.isError) {
    return (
      <tr>
        <td colSpan={cols}>
          <div className={base.empty}>
            Couldn't load the board. <Button size="sm" variant="ghost" onClick={() => query.refetch()}>Retry</Button>
          </div>
        </td>
      </tr>
    );
  }
  if (!rows) {
    return (
      <tr>
        <td colSpan={cols}>
          <div className={base.empty}>{filtered ? "Nothing matches this search." : empty}</div>
        </td>
      </tr>
    );
  }
  return <>{children}</>;
}
