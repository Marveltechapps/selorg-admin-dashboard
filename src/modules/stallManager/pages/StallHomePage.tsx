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
    return <div className={styles.empty}>Loading your stall…</div>;
  }

  if (dashboard.isError || !dashboard.data) {
    return (
      <div className={styles.bannerError}>
        {dashboard.error instanceof Error ? dashboard.error.message : "Could not load your stall."}
      </div>
    );
  }

  const { stall, manager, stats } = dashboard.data;

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div>
          <div className={styles.title}>{stall.name}</div>
          <div className={styles.sub}>
            {manager.name}, this is your container stall. Customer records you add stay on this stall.
          </div>
        </div>
        <Button variant="primary" onClick={() => navigate("/stall-my-records")}>
          Add a record
        </Button>
      </div>

      <div className={styles.card}>
        <div className={styles.stallMeta}>
          <span>
            Code <b>{stall.code}</b>
          </span>
          <span>
            Dark store area <b>{stall.areaName}</b>
          </span>
          <span>
            Address <b>{stall.address}</b>
          </span>
          <Badge label={stall.status === "active" ? "Active" : "Inactive"} tone={stall.status === "active" ? "green" : "grey"} />
        </div>
      </div>

      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{stats.total}</div>
          <div className={styles.kpiLabel}>Customers recorded</div>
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
    </div>
  );
}
