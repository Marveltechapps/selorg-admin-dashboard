import { useMemo, useState } from "react";
import { SEED_AUDIT_EVENTS } from "@/services/monitoring/auditSeed";
import { useAuditLog } from "@/modules/monitoring/hooks/useAuditLog";
import { SYSTEM_CONFIGS } from "@/services/workspace/data/system";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import styles from "./AuditLogPage.module.css";

const CONFIG = SYSTEM_CONFIGS.audit;
const TABS = CONFIG?.tabs ?? [];

/** Immutable audit timeline — events are logged, never edited (spec: "you can flag or export,
 * not edit"). No mutation, no service; static seed like the other stream layouts. */
export function AuditLogPage() {
  const [tab, setTab] = useState(TABS[0] ?? "All events");
  const { data: apiEvents } = useAuditLog(tab);
  const allEvents = apiEvents && apiEvents.length > 0 ? apiEvents : SEED_AUDIT_EVENTS;

  const filtered = useMemo(
    () => (tab === "All events" ? allEvents : allEvents.filter((e) => e.tab === tab)),
    [tab, allEvents]
  );

  return (
    <div className={styles.wrap}>
      {CONFIG ? (
        <Card className={styles.hintCard}>
          <p className={styles.hint}>{CONFIG.hint}</p>
          {CONFIG.flow.length > 0 ? <FlowStrip flow={CONFIG.flow} activeIndex={CONFIG.flowAt} /> : null}
        </Card>
      ) : null}

      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="audit" /> : null}

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No events in "${tab}"`} />
      ) : (
        <Card className={styles.feedCard}>
          {filtered.map((event) => (
            <div key={event.id} className={styles.row}>
              <span className={styles.time}>{event.time}</span>
              <div className={styles.body}>
                <div className={styles.top}>
                  <span className={styles.eventName}>{event.event}</span>
                  <span className={styles.module}>{event.module}</span>
                </div>
                <div className={styles.meta}>
                  {event.user} · {event.record} · {event.deviceIp}
                </div>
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
