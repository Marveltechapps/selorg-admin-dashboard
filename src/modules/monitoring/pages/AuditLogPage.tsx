import { useMemo, useState } from "react";
import { useAuditLog } from "@/modules/monitoring/hooks/useAuditLog";
import { SYSTEM_CONFIGS } from "@/services/workspace/data/system";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import styles from "./AuditLogPage.module.css";

const CONFIG = SYSTEM_CONFIGS.audit;
const TABS = CONFIG?.tabs ?? [];
const ROLES = ["All roles", "Customer", "Picker", "Rider", "Admin"] as const;

/** Immutable audit timeline. Events are loaded from the admin audit API and filtered by tab. */
export function AuditLogPage() {
  const [tab, setTab] = useState(TABS[0] ?? "All events");
  const [role, setRole] = useState<(typeof ROLES)[number]>("All roles");
  const { data: apiEvents, isLoading, isError, error, refetch, dataUpdatedAt } = useAuditLog();
  const connected = useOpsConnection();
  const allEvents = apiEvents ?? [];
  const today = new Date().toDateString();
  const todayCount = allEvents.filter((e) => e.at && new Date(e.at).toDateString() === today).length;
  const flagged = allEvents.filter((e) => e.severity === "warning" || e.severity === "critical").length;

  const filtered = useMemo(
    () =>
      allEvents.filter((event) => {
        const roleOk = role === "All roles" || event.role === role;
        const tabOk = tab === "All events" || event.tab === tab;
        return roleOk && tabOk;
      }),
    [tab, role, allEvents]
  );

  return (
    <div className={styles.wrap}>
      {CONFIG ? (
        <Card className={styles.hintCard}>
          <p className={styles.hint}>{CONFIG.hint}</p>
        </Card>
      ) : null}

      <LiveBar connected={connected} updatedAt={dataUpdatedAt} hint="New admin, order, stock and workforce actions appear as they happen" />

      <KpiStrip
        moduleId="audit"
        kpis={[
          { value: allEvents.length.toLocaleString(), label: "Recent events" },
          { value: todayCount.toLocaleString(), label: "Today" },
          { value: String(flagged), label: "Warnings & critical", color: flagged ? "var(--amber-tx)" : undefined },
          { value: filtered.length.toLocaleString(), label: "In this view" },
        ]}
      />

      <div className={styles.tabs}>
        {ROLES.map((item) => (
          <button key={item} type="button" className={styles.tabChip} data-active={item === role} onClick={() => setRole(item)}>
            {item}
          </button>
        ))}
      </div>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <CardSkeleton />
      ) : isError ? (
        <ErrorState message={error instanceof Error ? error.message : "Couldn't load the audit log."} onRetry={() => refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState title={`No events in "${role === "All roles" ? tab : role}"`} description="Customer, picker, rider, and admin actions are listed here with the change and its details." />
      ) : (
        <Card className={styles.feedCard}>
          {filtered.map((event) => (
            <div key={event.id} className={styles.row}>
              <span className={styles.time}>{event.time}</span>
              <div className={styles.body}>
                <div className={styles.top}>
                  <span className={styles.eventName}>{event.event}</span>
                  <span className={styles.module} data-role={event.role}>{event.role}</span>
                  <span className={styles.module}>{event.module}</span>
                </div>
                <div className={styles.meta}>
                  {event.user} · {event.record} · {event.deviceIp}
                </div>
                {event.details && event.details !== event.newValue && event.details !== "—" ? (
                  <div className={styles.details}>{event.details}</div>
                ) : null}
                <div className={styles.diff}>
                  <span className={styles.oldValue}>{event.oldValue}</span>
                  <span className={styles.arrow}>→</span>
                  <span className={styles.newValue}>{event.newValue}</span>
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
