import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/apiClient";
import { useNavigate } from "react-router-dom";
import { UserX, UserCheck, Clock } from "lucide-react";
import { useDirectory, useSetPersonStatus } from "@/modules/workforce/hooks/useDirectory";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { WorkerStatusDialog } from "@/modules/workforce/components/WorkerStatusDialog";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat } from "@/types/common";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { ModuleId } from "@/constants/nav";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import { HubChangeMarks, HubChangeQueue } from "@/modules/workforce/components/HubChangeDialog";
import styles from "./DirectoryWorkspacePage.module.css";

const MODULE_BY_KIND: Record<WorkerKind, ModuleId> = { rider: "rider-dir", picker: "picker-dir" };

type LocationReview = {
  id: string;
  pickerId: string;
  name: string;
  uniqueId: string;
  punchIn: string | null;
  warehouseKey: string;
  locationSource: string;
};

function LocationReviewQueue({ kind }: { kind: WorkerKind }) {
  const navigate = useNavigate();
  const [items, setItems] = useState<LocationReview[]>([]);

  useEffect(() => {
    let cancelled = false;
    api
      .get<LocationReview[]>("/api/v1/admin/picker/location-reviews", { role: kind })
      .then((rows) => {
        if (!cancelled) setItems(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [kind]);

  if (!items.length) return null;

  return (
    <Card className={styles.flowCard}>
      <div className={styles.name}>Location review</div>
      <div className={styles.locationLine}>
        These clock-ins reused a location the phone saved earlier, including at hub login. Confirm the worker was on site before payroll.
      </div>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={styles.tabChip}
          onClick={() => navigate(`/${MODULE_BY_KIND[kind]}/${item.pickerId}`)}
        >
          {item.name}
          {item.uniqueId ? ` · ${item.uniqueId}` : ""}
          {item.warehouseKey ? ` · ${item.warehouseKey}` : ""}
          {item.locationSource === "recent_fix" ? " · saved location" : ""}
        </button>
      ))}
    </Card>
  );
}
const REACTIVATE_TAB: Record<WorkerKind, string> = { rider: "Available", picker: "Available" };

function normStatus(s: string): string {
  return s.toLowerCase().replace(/[\s_-]+/g, "_");
}

function isSuspended(p: WorkforcePerson): boolean {
  const s = normStatus(p.status.label);
  return s === "suspended" || s === "blocked";
}

function computeKpis(people: WorkforcePerson[], kind: WorkerKind): KpiStat[] {
  const total = people.length;
  const suspended = people.filter(isSuspended).length;
  if (kind === "picker") {
    const pickingNow = people.filter((p) => p.tab === "Picking now").length;
    const onShift = people.filter((p) => p.tab === "Picking now" || p.tab === "Available").length;
    return [
      { label: "Pickers", value: String(total) },
      { label: "On shift", value: String(onShift) },
      { label: "Picking now", value: String(pickingNow) },
      { label: "Suspended", value: String(suspended), color: suspended ? "var(--red-tx)" : undefined },
    ];
  }
  const onDelivery = people.filter((p) => p.tab === "On delivery").length;
  const available = people.filter((p) => p.tab === "Available").length;
  return [
    { label: "Riders", value: String(total) },
    { label: "On delivery", value: String(onDelivery) },
    { label: "Available", value: String(available) },
    { label: "Suspended", value: String(suspended), color: suspended ? "var(--red-tx)" : undefined },
  ];
}

function formatElapsed(sinceIso: string, now: number): string {
  const start = new Date(sinceIso).getTime();
  if (Number.isNaN(start)) return "—";
  const total = Math.max(0, Math.floor((now - start) / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  return now;
}

function isPicking(person: WorkforcePerson): boolean {
  return person.kind === "picker" && (person.tab === "Picking now" || Boolean(person.isOnline));
}

function shiftLabel(person: WorkforcePerson): string {
  const name = person.shiftName?.trim();
  const time = person.shiftTime?.trim();
  if (name && time) return `${name} · ${time}`;
  if (time) return time;
  if (name) return name;
  return "Shift not set";
}

/** Break time past the session allowance, including the running break. */
function breakOverrunSeconds(person: WorkforcePerson, now: number): number {
  const running = person.onBreak && person.breakStartedAt
    ? Math.max(0, Math.floor((now - new Date(person.breakStartedAt).getTime()) / 1000))
    : 0;
  return Math.max(0, (person.breakSecondsClosed ?? 0) + running - (person.breakAllowanceSeconds ?? 0));
}

function clockOf(totalSeconds: number): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(totalSeconds / 60))}:${p(totalSeconds % 60)}`;
}

function PickerDuty({ person, now }: { person: WorkforcePerson; now: number }) {
  const overrun = person.isOnline ? breakOverrunSeconds(person, now) : 0;
  return (
    <div className={styles.dutyRow}>
      {isPicking(person) ? (
        <div className={styles.dutyItem}>
          <Clock size={12} />
          <span>{shiftLabel(person)}</span>
        </div>
      ) : null}
      <div className={styles.dutyItem}>
        <span className={styles.onlineDot} data-on={person.isOnline ? "true" : "false"} />
        {person.isOnline && person.onlineSince ? (
          <span>
            {person.onBreak ? "On break" : "Online"}{" "}
            <span className={styles.timerValue}>{formatElapsed(person.onlineSince, now)}</span>
          </span>
        ) : (
          <span>{person.isOnline ? "Online" : "Offline"}</span>
        )}
      </div>
      {overrun > 0 ? (
        <div className={styles.dutyItem} style={{ color: "var(--red-tx)", fontWeight: 700 }}>
          Break over +{clockOf(overrun)}
        </div>
      ) : null}
    </div>
  );
}

export function DirectoryWorkspacePage({ kind }: { kind: WorkerKind }) {
  const moduleId = MODULE_BY_KIND[kind];
  const config = WORKFORCE_CONFIGS[moduleId];
  const { data: people, isLoading, isError, refetch, dataUpdatedAt } = useDirectory(kind);
  const connected = useOpsConnection();
  const setStatus = useSetPersonStatus(kind);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const navigate = useNavigate();
  const tabs = config?.tabs ?? ["All"];
  const [tab, setTab] = useState<string>(tabs[0] ?? "All");
  const [statusTarget, setStatusTarget] = useState<WorkforcePerson | null>(null);
  const clockOn = Boolean(people?.some((person) => person.isOnline && person.onlineSince));
  const now = useNow(clockOn);

  const filtered = useMemo(() => {
    if (!people) return [];
    if (tab.startsWith("All")) return people;
    return people.filter((p) => p.tab === tab);
  }, [people, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !people) return <ErrorState message="Couldn't load the directory." onRetry={() => refetch()} />;

  const canEdit = can(moduleId, "edit");
  const liveKpis = computeKpis(people, kind);

  function changeStatus(reason?: string) {
    const person = statusTarget;
    if (!person) return;
    const suspending = !isSuspended(person);
    setStatus.mutate(
      {
        id: person.id,
        status: suspending ? { label: "Suspended", tone: "red" } : { label: "Active", tone: "green" },
        tab: suspending ? "Suspended" : REACTIVATE_TAB[kind],
        note: reason,
      },
      {
        onSuccess: () => {
          pushToast(`${person.name} — ${suspending ? "suspended" : "reactivated"}`, "success");
          setStatusTarget(null);
        },
        onError: (e) => pushToast((e as Error).message || "Couldn't update status", "error"),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={liveKpis} moduleId={moduleId} />
      <LocationReviewQueue kind={kind} />
      <HubChangeQueue kind={kind} people={people} />
      <LiveBar
        connected={connected}
        updatedAt={dataUpdatedAt}
        hint={connected ? `Updates as soon as a ${kind} is approved, edited, suspended, or goes on duty.` : "Socket reconnecting — refreshing on a short timer."}
      />

      <div className={styles.tabs}>
        {tabs.map((t) => {
          const count = t.startsWith("All") ? people.length : people.filter((p) => p.tab === t).length;
          return (
            <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
              {t}
              {count > 0 && <span className={styles.tabCount}>{count}</span>}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`Nobody in "${tab}"`} />
      ) : (
        <div className={styles.grid}>
          {filtered.map((person) => (
            <Card
              key={person.id}
              className={styles.card}
              onClick={() => navigate(`/${moduleId}/${person.id}`)}
              style={{ cursor: "pointer" }}
            >
              <div className={styles.cardHeader}>
                <div className={styles.cardHeaderBody}>
                  <div className={styles.name}>{person.name}</div>
                  <div className={styles.publicId}>{person.uniqueId || "—"}</div>
                  <div className={styles.locationLine}>
                    {person.locationLabel} · {person.location}
                  </div>
                  <HubChangeMarks hubChange={person.hubChange} />
                  {person.contact && person.contact !== "—" ? (
                    <div className={styles.contactLine}>
                      {person.contactLabel} · {person.contact}
                      {person.vehicle ? ` · ${person.vehicle}` : ""}
                    </div>
                  ) : null}
                  <PickerDuty person={person} now={now} />
                </div>
                <Badge label={person.status.label} tone={person.status.tone} />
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
                <div className={styles.actionsRow} onClick={(e) => e.stopPropagation()}>
                  <Button
                    size="sm"
                    variant={isSuspended(person) ? "primary" : "danger"}
                    onClick={() => setStatusTarget(person)}
                  >
                    {isSuspended(person) ? (
                      <><UserCheck size={13} /> Reactivate</>
                    ) : (
                      <><UserX size={13} /> Suspend</>
                    )}
                  </Button>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}

      <WorkerStatusDialog
        open={statusTarget !== null}
        onOpenChange={(v) => { if (!v) setStatusTarget(null); }}
        kind={kind}
        name={statusTarget?.name ?? ""}
        suspending={statusTarget ? !isSuspended(statusTarget) : true}
        isLoading={setStatus.isPending}
        onConfirm={changeStatus}
      />
    </div>
  );
}
