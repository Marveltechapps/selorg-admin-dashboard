import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useTransfers, useAdvanceTransfer } from "@/modules/warehouse/hooks/useTransfers";
import { TRANSFER_STAGE_ORDER, nextTransferStatus, toneForStatus } from "@/services/warehouse/transferStatus";
import { WAREHOUSE_CONFIGS } from "@/services/workspace/data/warehouse";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { Tone, WorkspaceRow } from "@/types/common";
import type { Transfer } from "@/types/warehouse";
import styles from "./TransfersKanbanPage.module.css";

const CONFIG = WAREHOUSE_CONFIGS.transfers;

function priorityTone(priority: string): Tone {
  if (priority === "High") return "red";
  if (priority === "Low") return "grey";
  return "blue";
}

export function TransfersKanbanPage() {
  const { data: transfers, isLoading, isError, refetch } = useTransfers();
  const advance = useAdvanceTransfer();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canApprove = can("transfers", "approve");
  const canCreate = can("transfers", "create") || can("transfers", "edit");
  const [view, setView] = useState<ViewMode>("workspace");

  const columns = useMemo(() => {
    if (!transfers) return [];
    const statuses = new Set(transfers.map((t) => t.status.label));
    const ordered = TRANSFER_STAGE_ORDER.filter((s) => statuses.has(s));
    const extra = [...statuses].filter((s) => !(TRANSFER_STAGE_ORDER as readonly string[]).includes(s));
    return [...ordered, ...extra];
  }, [transfers]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !transfers) return <ErrorState message="Couldn't load transfers." onRetry={() => refetch()} />;

  function handleAdvance(t: Transfer) {
    advance.mutate(t.id, {
      onSuccess: (updated) => {
        if (updated.status.label !== t.status.label) {
          pushToast(`${t.id} moved to ${updated.status.label}`, "success");
        }
      },
    });
  }

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="transfers" />

      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="transfers" /> : null}

      <div className={styles.headerRow}>
        <ViewToggle view={view} onChange={setView} />
        {canCreate ? (
          <Button size="sm" variant="primary" onClick={() => pushToast("New transfer draft created", "success")}>
            <Plus size={13} /> New transfer
          </Button>
        ) : null}
      </div>

      {view === "list" ? (
        <RecordsListTable
          columns={CONFIG?.columns ?? []}
          rows={transfers.map(
            (t): WorkspaceRow => [t.id, t.toStore, t.priority, t.requested, t.approved, t.dispatched, t.received, t.status]
          )}
        />
      ) : (
      <div className={styles.board}>
        {columns.map((status) => {
          const cards = transfers.filter((t) => t.status.label === status);
          return (
            <div key={status} className={styles.column}>
              <div className={styles.columnHeader}>
                <span className={styles.columnTitle}>{status}</span>
                <span className={styles.columnCount}>{cards.length}</span>
              </div>
              <div className={styles.columnBody}>
                {cards.map((t) => {
                  const next = nextTransferStatus(t.status.label);
                  return (
                    <Card key={t.id} className={styles.cardEl}>
                      <div className={styles.cardTop}>
                        <span className={styles.cardId}>{t.id}</span>
                        <Badge label={t.priority} tone={priorityTone(t.priority)} />
                      </div>
                      <div className={styles.cardStore}>{t.toStore}</div>
                      <div className={styles.cardMeta}>
                        <span>Priority · {t.priority}</span>
                        <span>Requested · {t.requested}</span>
                      </div>
                      <div className={styles.cardFigs}>
                        <div className={styles.cardFig}>
                          <span className={styles.cardFigValue}>{t.approved}</span>
                          <span className={styles.cardFigLabel}>Approved</span>
                        </div>
                        <div className={styles.cardFig}>
                          <span className={styles.cardFigValue}>{t.dispatched}</span>
                          <span className={styles.cardFigLabel}>Dispatched</span>
                        </div>
                      </div>
                      <div className={styles.cardBottom}>
                        <Badge label={t.status.label} tone={toneForStatus(t.status.label)} />
                        {canApprove && next ? (
                          <Button size="sm" isLoading={advance.isPending} onClick={() => handleAdvance(t)}>
                            Advance
                          </Button>
                        ) : null}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
