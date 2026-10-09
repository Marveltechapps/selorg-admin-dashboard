import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { opsApi, type TrackingRow } from "@/modules/bulkDelivery/api";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import { Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

type Tab = "all" | "on_route" | "stopped";
const TABS: [Tab, string][] = [
  ["all", "All vehicles"],
  ["on_route", "On route"],
  ["stopped", "Stopped"],
];

const MOVING = new Set(["on_route"]);

export function TrackingPage() {
  const connected = useOpsConnection();
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const board = useQuery({
    queryKey: ["bulk-tracking"],
    queryFn: () => opsApi.tracking(),
    staleTime: 0,
    refetchInterval: connected ? 10_000 : 8_000,
  });

  const needle = q.trim().toLowerCase();
  const k = board.data?.kpis;
  const rows = useMemo(() => {
    const all = board.data?.rows ?? [];
    return all.filter((r) => {
      if (tab === "on_route" && !MOVING.has(r.status.key)) return false;
      if (tab === "stopped" && MOVING.has(r.status.key)) return false;
      if (!needle) return true;
      return `${r.vehicle} ${r.driver} ${r.location} ${r.nextStop} ${r.store} ${r.batchId ?? ""}`.toLowerCase().includes(needle);
    });
  }, [board.data?.rows, tab, needle]);

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Live vehicle tracking</div>
          <div className={base.sub}>Bulk vehicles with the driver's last GPS ping, the open batch, and the next stop.</div>
        </div>
      </div>
      <LiveBar
        connected={connected}
        updatedAt={board.data?.asOf ?? board.dataUpdatedAt}
        hint={connected ? "Location updates as soon as a driver sends a GPS ping." : "Socket reconnecting — refreshing on a short timer."}
      />

      <KpiStrip
        moduleId="bd-track"
        kpis={[
          { label: "Bulk vehicles", value: String(k?.vehicles ?? "—") },
          { label: "Active", value: String(k?.live ?? "—") },
          { label: "On route", value: String(k?.onRoute ?? "—") },
          { label: "Loading", value: String(k?.loading ?? "—") },
          { label: "Parked", value: String(k?.parked ?? "—") },
          { label: "Stops left", value: String(k?.deliveriesRemaining ?? "—") },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <div className={base.filters}>
        <div className={styles.search}>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search vehicle, driver or stop" aria-label="Search" />
        </div>
      </div>

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Driver</th>
              <th>Location</th>
              <th>Next stop</th>
              <th>Last ping</th>
              <th>Orders left</th>
              <th>Status</th>
              <th>Store</th>
            </tr>
          </thead>
          <tbody>
            {board.isLoading ? (
              <tr>
                <td colSpan={8} className={base.muted}>
                  Loading…
                </td>
              </tr>
            ) : board.isError ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>
                    Couldn't load vehicle tracking.{" "}
                    <Button size="sm" variant="ghost" onClick={() => board.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>{needle || tab !== "all" ? "Nothing matches this view." : "No bulk vehicles on the fleet."}</div>
                </td>
              </tr>
            ) : (
              rows.map((r) => <TrackRow key={r.id} row={r} />)
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TrackRow({ row }: { row: TrackingRow }) {
  return (
    <tr>
      <td>
        <div>{row.vehicle}</div>
        <div className={base.muted}>{row.vehicleType}</div>
      </td>
      <td>
        {row.driver}
        {row.batchId ? <div className={base.muted}>{row.batchId}</div> : null}
      </td>
      <td>{row.location}</td>
      <td>{row.nextStop}</td>
      <td>{row.lastPing}</td>
      <td className={styles.num}>{row.ordersLeft == null ? "—" : row.ordersLeft}</td>
      <td>
        <Badge label={row.status.label} tone={row.status.tone} />
      </td>
      <td>{row.store}</td>
    </tr>
  );
}
