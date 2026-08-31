import { useMemo, useState } from "react";
import { UserX, UserCheck } from "lucide-react";
import { useDirectory, useSetPersonStatus } from "@/modules/workforce/hooks/useDirectory";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { ModuleId } from "@/constants/nav";
import styles from "./DirectoryWorkspacePage.module.css";

const MODULE_BY_KIND: Record<WorkerKind, ModuleId> = { rider: "rider-dir", picker: "picker-dir" };
const REACTIVATE_TAB: Record<WorkerKind, string> = { rider: "Available", picker: "Available" };

export function DirectoryWorkspacePage({ kind }: { kind: WorkerKind }) {
  const moduleId = MODULE_BY_KIND[kind];
  const config = WORKFORCE_CONFIGS[moduleId];
  const { data: people, isLoading, isError, refetch } = useDirectory(kind);
  const setStatus = useSetPersonStatus(kind);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState(config?.tabs[0] ?? "All");

  const filtered = useMemo(() => {
    if (!people) return [];
    if (tab.startsWith("All")) return people;
    return people.filter((p) => p.tab === tab);
  }, [people, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !people) return <ErrorState message="Couldn't load the directory." onRetry={() => refetch()} />;

  const canEdit = can(moduleId, "edit");

  function toggleSuspend(person: WorkforcePerson) {
    const suspending = person.status.label !== "Suspended";
    setStatus.mutate(
      {
        id: person.id,
        status: suspending ? { label: "Suspended", tone: "red" } : { label: "Available", tone: "green" },
        tab: suspending ? "Suspended" : REACTIVATE_TAB[kind],
      },
      {
        onSuccess: () => pushToast(`${person.name} — ${suspending ? "suspended" : "reactivated"}`, "success"),
        onError: () => pushToast("Couldn't update status", "error"),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      {config ? <KpiStrip kpis={config.kpis} moduleId={moduleId} /> : null}

      {config && config.flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={config.flow} activeIndex={config.flowAt} />
        </Card>
      ) : null}

      <div className={styles.tabs}>
        {(config?.tabs ?? []).map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`Nobody in "${tab}"`} />
      ) : (
        <div className={styles.grid}>
          {filtered.map((person) => (
            <Card key={person.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <div className={styles.name}>{person.name}</div>
                  <div className={styles.locationLine}>
                    {person.locationLabel}: {person.location}
                  </div>
                </div>
                <Badge label={person.status.label} tone={person.status.tone} />
              </div>

              <div className={styles.contactLine}>
                {person.contactLabel}: {person.contact}
                {person.vehicle ? ` · ${person.vehicle}` : ""}
              </div>

              <div className={styles.statsGrid}>
                {person.stats.map((stat) => (
                  <div key={stat.label} className={styles.stat}>
                    <span className={styles.statValue}>{stat.value}</span>
                    <span className={styles.statLabel}>{stat.label}</span>
                  </div>
                ))}
              </div>

              {canEdit ? (
                <div className={styles.actionsRow}>
                  <Button
                    size="sm"
                    variant={person.status.label === "Suspended" ? "primary" : "danger"}
                    isLoading={setStatus.isPending}
                    onClick={() => toggleSuspend(person)}
                  >
                    {person.status.label === "Suspended" ? (
                      <>
                        <UserCheck size={13} /> Reactivate
                      </>
                    ) : (
                      <>
                        <UserX size={13} /> Suspend
                      </>
                    )}
                  </Button>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
