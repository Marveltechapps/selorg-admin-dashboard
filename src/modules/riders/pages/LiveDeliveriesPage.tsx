import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import type { Tone } from "@/types/common";
import styles from "./RidersLivePage.module.css";

const TABS = ["All", "Assigned", "Out for delivery", "Picked up", "Delivered", "Exception"];

interface LiveOrder {
  id: string;
  customerName: string;
  riderId: string | null;
  riderName: string | null;
  store: string;
  zone: string;
  assignedAt: string;
  eta: string;
  status: string;
  rawStatus: string;
}

interface LiveOrdersResponse {
  orders: LiveOrder[];
  total: number;
  counts: Record<string, number>;
  avgDelivery?: string;
  page: number;
  limit: number;
  asOf?: string;
}

function statusTone(status: string): Tone {
  if (status === "Out for delivery" || status === "Assigned") return "blue";
  if (status === "Picked up") return "amber";
  if (status === "Delivered") return "green";
  if (status === "Exception") return "red";
  return "grey";
}

async function fetchLiveOrders(tab: string, search: string): Promise<LiveOrdersResponse> {
  const q = new URLSearchParams({ tab, limit: "100" });
  if (search) q.set("search", search);
  const res = await api.get<unknown>(`/api/v1/rider/dispatch/live-orders?${q}`);
  const d = (res as Record<string, unknown>)["data"] ?? res;
  return d as LiveOrdersResponse;
}

export function LiveDeliveriesPage() {
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const connected = useOpsConnection();

  const { data, isLoading, isError, refetch, dataUpdatedAt, isFetching } = useQuery({
    queryKey: ["live-orders", tab, search],
    queryFn: () => fetchLiveOrders(tab, search),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });

  const orders = data?.orders ?? [];
  const counts = data?.counts ?? {};

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput);
  }

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load live deliveries." onRetry={() => refetch()} />;

  const updated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "";

  return (
    <div className={styles.wrap}>
      <div className={styles.liveRow}>
        <span className={styles.livePill} data-live={connected}>
          {connected ? "Live" : "Refreshing"}
          {updated ? ` · ${updated}` : ""}
          {isFetching && !isLoading ? " · updating" : ""}
        </span>
        <span className={styles.liveHint}>Open orders update as riders accept, pick up, and deliver. Delivered and exceptions are today's.</span>
      </div>
      <Card className={styles.statsCard}>
        <KpiStrip
          moduleId="deliveries"
          kpis={[
            { value: String(counts["Active"] ?? 0), label: "Active" },
            { value: String(counts["Out for delivery"] ?? 0), label: "Out for delivery" },
            { value: String(counts["Picked up"] ?? 0), label: "Picked up" },
            { value: String(counts["Assigned"] ?? 0), label: "Assigned" },
            { value: String(counts["Exception"] ?? 0), label: "Exceptions", color: counts["Exception"] ? "var(--red-tx)" : undefined },
            { value: data?.avgDelivery ?? "—", label: "Avg delivery" },
          ]}
        />
      </Card>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <Card>
        <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
          <form onSubmit={handleSearch} style={{ display: "flex", gap: 8, flex: 1 }}>
            <input
              className={styles.searchInput ?? ""}
              style={{
                flex: 1,
                padding: "7px 12px",
                border: "1px solid var(--border)",
                borderRadius: 8,
                fontSize: 13,
                background: "var(--surface)",
                color: "var(--ink)",
              }}
              placeholder="Search order, customer, rider…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button
              type="submit"
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                border: "1px solid var(--border)",
                background: "var(--surface)",
                fontSize: 13,
                cursor: "pointer",
                color: "var(--ink)",
              }}
            >
              Search
            </button>
          </form>
          <span style={{ fontSize: 12, color: "var(--mu)", whiteSpace: "nowrap" }}>
            {data?.total ?? 0} records
          </span>
        </div>

        {orders.length === 0 ? (
          <EmptyState title={`No orders in "${tab}"`} />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["Order", "Customer", "Rider", "Store", "Zone", "Assigned", "ETA", "Status"].map((col) => (
                    <th key={col} style={{ textAlign: "left", padding: "8px 12px", fontWeight: 600, color: "var(--mu)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.4px", whiteSpace: "nowrap" }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} style={{ borderBottom: "1px solid var(--border-subtle, var(--border))" }}>
                    <td style={{ padding: "10px 12px", fontWeight: 600, color: "var(--primary)" }}>{o.id}</td>
                    <td style={{ padding: "10px 12px", color: "var(--ink)" }}>{o.customerName}</td>
                    <td style={{ padding: "10px 12px", color: o.riderName ? "var(--ink)" : "var(--mu)" }}>
                      {o.riderName ?? "—"}
                    </td>
                    <td style={{ padding: "10px 12px", color: "var(--ink)" }}>{o.store}</td>
                    <td style={{ padding: "10px 12px", color: "var(--ink)" }}>{o.zone}</td>
                    <td style={{ padding: "10px 12px", color: "var(--mu)", whiteSpace: "nowrap" }}>{o.assignedAt}</td>
                    <td style={{ padding: "10px 12px", color: "var(--mu)", whiteSpace: "nowrap" }}>{o.eta}</td>
                    <td style={{ padding: "10px 12px" }}>
                      <Badge label={o.status} tone={statusTone(o.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
