import { useMemo, useState } from "react";
import { Send, Pause, Play } from "lucide-react";
import {
  useNotificationEntries,
  useDeliveryLog,
  useSetNotificationActive,
  useSendTest,
} from "@/modules/notifications/hooks/useNotifications";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import type { NotificationEntry } from "@/types/notificationRule";
import type { Badge as BadgeT, WorkspaceRow } from "@/types/common";
import styles from "./NotificationsPage.module.css";

const TABS = ["Templates", "Rules", "Channels", "Delivery log"];

const COLS = ["Name", "Trigger", "Audience", "Channel", "Timing", "Sent 24h", "Delivery", "Status"];
const LIST_COLS = ["Name", "Trigger", "Audience", "Channel", "Timing", "Delivery", "Status"];
const LOG_COLS = ["Notification", "Recipient", "Message", "Channel", "Sent", "Outcome", "Status"];

type Sev = "Critical" | "Warning" | "Information" | "Resolved";

const TILE_COLOR: Record<Sev, { c: string; bg: string }> = {
  Critical: { c: "var(--red-tx)", bg: "var(--red-bg)" },
  Warning: { c: "var(--amber-tx)", bg: "var(--amber-bg)" },
  Information: { c: "var(--blue-tx)", bg: "var(--blue-bg)" },
  Resolved: { c: "var(--brand-ink)", bg: "var(--bsoft)" },
};

function asBadge(status: BadgeT | string | null | undefined): BadgeT {
  if (status && typeof status === "object" && typeof status.label === "string") return status;
  if (typeof status === "string" && status.trim()) return { label: status, tone: "grey" };
  return { label: "Unknown", tone: "grey" };
}

function sevOf(text: string): Sev {
  if (/critical|failed|breach|offline|error/i.test(text)) return "Critical";
  if (/warn|delay|pending|low|paused|watch|expir/i.test(text)) return "Warning";
  if (/resolved|closed|complete|sent|delivered|opened|clicked|healthy|active/i.test(text)) return "Resolved";
  return "Information";
}

interface AlertRow {
  key: string;
  title: string;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  when: string;
  status: BadgeT;
  entry?: NotificationEntry;
  outcome?: string;
}

export function NotificationsPage() {
  const { data: entries, isLoading, isError, refetch, dataUpdatedAt: entriesUpdatedAt } = useNotificationEntries();
  const { data: log, dataUpdatedAt: logUpdatedAt } = useDeliveryLog();
  const connected = useOpsConnection();
  const [tab, setTab] = useState(TABS[0] as string);
  const isLog = tab === "Delivery log";
  const [view, setView] = useState<ViewMode>("workspace");
  const setActive = useSetNotificationActive();
  const sendTest = useSendTest();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const rows: AlertRow[] = useMemo(() => {
    if (tab === "Delivery log") {
      return (log ?? []).map((row, i) => {
        const status = row[row.length - 1];
        return {
          key: String(i),
          title: String(row[0]),
          col1: String(row[1]),
          col2: String(row[2]),
          col3: String(row[3]),
          col4: String(row[4]),
          when: String(row[4] ?? "—"),
          outcome: String(row[6] ?? ""),
          status: asBadge(status as BadgeT | string | null | undefined),
        };
      });
    }
    const kind = tab === "Templates" ? "template" : tab === "Rules" ? "rule" : "channel";
    return (entries ?? [])
      .filter((e) => e.kind === kind)
      .map((e) => ({
        key: e.id,
        title: e.name,
        col1: e.trigger,
        col2: e.audience,
        col3: e.channel,
        col4: e.timing,
        when: e.delivery,
        status: asBadge(e.status),
        entry: e,
      }));
  }, [tab, entries, log]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !entries) return <ErrorState message="Couldn't load notifications." onRetry={() => refetch()} />;

  const canEdit = can("notifications", "edit");

  const tiles: { sev: Sev; count: number }[] = (["Critical", "Warning", "Information", "Resolved"] as Sev[]).map(
    (sev) => ({ sev, count: rows.filter((r) => sevOf(`${asBadge(r.status).label} ${r.title}`) === sev).length })
  );

  function toggle(entry: NotificationEntry) {
    const status = asBadge(entry.status);
    const turningOn = status.label !== "Active";
    setActive.mutate(
      { id: entry.id, active: turningOn, kind: entry.kind },
      { onSuccess: () => pushToast(`${entry.name} ${turningOn ? "activated" : "paused"}`, "success") }
    );
  }

  return (
    <div className={styles.wrap}>
      <LiveBar
        connected={connected}
        updatedAt={isLog ? logUpdatedAt : entriesUpdatedAt}
        hint={isLog ? "Every notification sent to customers, pickers and riders appears as it goes out" : "Template and rule changes appear as they are saved"}
      />
      <div className={styles.tiles}>
        {tiles.map((t) => (
          <div key={t.sev} className={styles.tile} style={{ background: TILE_COLOR[t.sev].bg }}>
            <div className={styles.tileCount} style={{ color: TILE_COLOR[t.sev].c }}>
              {t.count}
            </div>
            <div className={styles.tileLabel} style={{ color: TILE_COLOR[t.sev].c }}>
              {t.sev}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        <ViewToggle view={view} onChange={setView} />
      </div>

      {rows.length === 0 ? (
        <EmptyState title={isLog ? "No notifications sent yet" : `No ${tab.toLowerCase()} configured`} />
      ) : view === "list" ? (
        <RecordsListTable
          columns={isLog ? LOG_COLS : LIST_COLS}
          rows={rows.map((r): WorkspaceRow =>
            isLog
              ? [r.title, r.col1, r.col2, r.col3, r.when, r.outcome ?? "—", r.status]
              : [r.title, r.col1, r.col2, r.col3, r.col4, r.when, r.status]
          )}
        />
      ) : (
        <div className={styles.list}>
          {rows.map((row) => {
            const status = asBadge(row.status);
            const sev = sevOf(`${status.label} ${row.title}`);
            return (
              <Card key={row.key} className={styles.item} style={{ borderLeftColor: TILE_COLOR[sev].c }}>
                <span className={styles.sevPill} style={{ background: TILE_COLOR[sev].bg, color: TILE_COLOR[sev].c }}>
                  {sev}
                </span>
                <div className={styles.itemBody}>
                  <div className={styles.itemTitle}>{row.title}</div>
                  {isLog ? (
                    <>
                      <div className={styles.itemBodyLine}>{row.col2}</div>
                      <div className={styles.itemMeta}>
                        To {row.col1} · {row.col3}
                        {row.outcome && row.outcome !== status.label ? ` · ${row.outcome}` : ""}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={styles.itemBodyLine}>
                        {COLS[1]}: {row.col1} · {COLS[2]}: {row.col2}
                      </div>
                      <div className={styles.itemMeta}>
                        {COLS[3]} {row.col3} · {COLS[4]} {row.col4}
                      </div>
                    </>
                  )}
                  {canEdit && row.entry && row.entry.kind !== "channel" ? (
                    <div className={styles.actionsRow}>
                      <Button size="sm" onClick={() => toggle(row.entry!)}>
                        {status.label === "Active" ? (
                          <>
                            <Pause size={12} /> Pause
                          </>
                        ) : (
                          <>
                            <Play size={12} /> Activate
                          </>
                        )}
                      </Button>
                      {can("notifications", "create") ? (
                        <Button
                          size="sm"
                          onClick={() =>
                            sendTest.mutate(row.entry!.id, {
                              onSuccess: () => pushToast(`Test sent for ${row.entry!.name}`, "success"),
                              onError: (err) =>
                                pushToast(err instanceof Error && err.message ? err.message : "Couldn't send the test notification", "error"),
                            })
                          }
                          isLoading={sendTest.isPending}
                        >
                          <Send size={12} /> Send test
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                <div className={styles.itemRight}>
                  <Badge label={status.label} tone={status.tone} />
                  <div className={styles.itemWhen}>{row.when}</div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
