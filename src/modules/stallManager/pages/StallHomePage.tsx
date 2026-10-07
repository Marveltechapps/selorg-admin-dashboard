import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { stallSelfApi } from "@/modules/stallManager/api";
import styles from "@/modules/stallManager/stall.module.css";

export function StallHomePage() {
  const navigate = useNavigate();
  const dashboard = useQuery({ queryKey: ["stall-me"], queryFn: stallSelfApi.me });

  if (dashboard.isLoading) {
    return <div className={styles.empty}>Loading your area…</div>;
  }

  if (dashboard.isError || !dashboard.data) {
    return (
      <div className={styles.bannerError}>
        {dashboard.error instanceof Error ? dashboard.error.message : "Could not load your area."}
      </div>
    );
  }

  const { area, manager, stats, myStats, stalls, stall } = dashboard.data;
  const mine = myStats ?? stats;
  const areaLabel = area?.areaName || stall?.areaName || "Your dark store";

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div>
          <div className={styles.title}>{areaLabel}</div>
          <div className={styles.sub}>
            {manager.name}, these are your assigned container stalls in {area?.darkStoreName || stall?.darkStoreName || "your dark store"} and the customers recorded there.
          </div>
        </div>
        <Button variant="primary" onClick={() => navigate("/stall-my-records")}>
          My records
        </Button>
      </div>

      <div className={styles.cardTitle}>Your stats</div>
      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{mine.total}</div>
          <div className={styles.kpiLabel}>Your customers</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{mine.appDownloaded}</div>
          <div className={styles.kpiLabel}>You recorded an app download</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{mine.orderPlaced}</div>
          <div className={styles.kpiLabel}>You recorded an order</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{mine.today}</div>
          <div className={styles.kpiLabel}>You added today</div>
        </div>
      </div>

      <div className={styles.cardTitle}>Your stalls</div>
      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{stats.total}</div>
          <div className={styles.kpiLabel}>Customers at your stalls</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{stats.appDownloaded}</div>
          <div className={styles.kpiLabel}>Downloaded the app</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{stats.orderPlaced}</div>
          <div className={styles.kpiLabel}>Placed an order</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{stats.today}</div>
          <div className={styles.kpiLabel}>Added today</div>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Stall</th>
              <th>Customers</th>
              <th>App downloads</th>
              <th>Orders</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {(stalls ?? []).length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className={styles.empty}>No container stalls are assigned to you yet. Ask an admin to assign one.</div>
                </td>
              </tr>
            ) : (
              (stalls ?? []).map((row) => (
                <tr key={row.id}>
                  <td>
                    {row.name}
                    <div className={styles.muted}>{row.code}</div>
                  </td>
                  <td>{row.total}</td>
                  <td>{row.appDownloaded}</td>
                  <td>{row.orderPlaced}</td>
                  <td>
                    <Badge label={row.status === "active" ? "Active" : "Inactive"} tone={row.status === "active" ? "green" : "grey"} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
