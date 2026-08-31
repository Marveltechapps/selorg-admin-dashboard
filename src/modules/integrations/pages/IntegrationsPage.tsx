import { useState } from "react";
import { useIntegrations, useTestConnection } from "@/modules/integrations/hooks/useIntegrations";
import { SYSTEM_CONFIGS } from "@/services/workspace/data/system";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { SectionsBoard, ConfigRow } from "@/components/workspace/SectionsBoard";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { Badge, WorkspaceRow } from "@/types/common";
import styles from "./IntegrationsPage.module.css";

const CONFIG = SYSTEM_CONFIGS.integrations;
const SECTIONS = CONFIG?.tabs ?? ["Integrations"];
const DEFAULT_SECTION = SECTIONS[0] ?? "Integrations";

function badgeOf(cell: WorkspaceRow[number]): Badge {
  return typeof cell === "string" ? { label: cell, tone: "grey" } : cell;
}

export function IntegrationsPage() {
  const { data: integrations, isLoading, isError, refetch } = useIntegrations();
  const testConnection = useTestConnection();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [section, setSection] = useState(DEFAULT_SECTION);

  if (isLoading) return <CardSkeleton />;
  if (isError || !integrations) return <ErrorState message="Couldn't load integrations." onRetry={() => refetch()} />;

  const connected = integrations.filter((i) => i.status.label === "Connected").length;
  const degraded = integrations.filter((i) => i.status.label === "Degraded").length;
  const totalRetries = integrations.reduce((sum, i) => sum + i.retries, 0);
  const canEdit = can("integrations", "edit");
  const columns = CONFIG?.columns ?? [];

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="integrations" />

      <KpiStrip
        moduleId="integrations"
        kpis={[
          { value: String(integrations.length), label: "Integrations" },
          { value: String(connected), label: "Connected" },
          { value: String(degraded), label: "Degraded", color: degraded ? "var(--amber-tx)" : undefined },
          { value: String(totalRetries), label: "Retries queued", color: totalRetries ? "var(--amber-tx)" : undefined },
          { value: "99.94%", label: "Uptime 30d" },
          { value: "1.2 s", label: "Avg sync" },
        ]}
      />

      <SectionsBoard
        sections={SECTIONS}
        active={section}
        onSelect={setSection}
        hint={section === "Integrations" ? "Connection state, last sync and retry queues across the platform and the four apps" : undefined}
      >
        {section === "Integrations" ? (
          <div className={styles.rows}>
            {integrations.map((i) => (
              <ConfigRow
                key={i.system}
                name={i.system}
                scope={i.type}
                detail={`Last sync: ${i.lastSync} · Latency: ${i.latency}`}
                value={i.environment}
                updatedLabel={`Updated ${i.retries}`}
                status={i.status.label}
                statusTone={i.status.tone}
                onConfigure={
                  canEdit
                    ? () =>
                        testConnection.mutate(i.system, {
                          onSuccess: () => pushToast(`${i.system} — connection healthy`, "success"),
                          onError: () => pushToast(`${i.system} — test failed`, "error"),
                        })
                    : undefined
                }
              />
            ))}
          </div>
        ) : (
          <div className={styles.rows}>
            {(CONFIG?.rows[section] ?? []).map((row, i) => {
              const status = badgeOf(row[row.length - 1]!);
              return (
                <ConfigRow
                  key={i}
                  name={String(row[0])}
                  scope={String(row[1])}
                  detail={`${columns[3]}: ${String(row[3])} · ${columns[4]}: ${String(row[4])}`}
                  value={String(row[2])}
                  updatedLabel={`Updated ${String(row[6])}`}
                  status={status.label}
                  statusTone={status.tone}
                  onConfigure={canEdit ? () => pushToast(`Configure — ${String(row[0])}`, "info") : undefined}
                />
              );
            })}
          </div>
        )}
      </SectionsBoard>
    </div>
  );
}
