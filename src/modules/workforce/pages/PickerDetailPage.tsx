import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Coffee, FileText, MapPin, Phone, UserCheck, UserX } from "lucide-react";
import {
  useLinkableHhdOperators,
  useLinkPickerHhd,
  usePickerActivity,
  usePickerDetail,
  useSetPersonStatus,
  useUnlinkPickerHhd,
} from "@/modules/workforce/hooks/useDirectory";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { WorkerStatusDialog } from "@/modules/workforce/components/WorkerStatusDialog";
import { Dialog } from "@/components/ui/Dialog";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat } from "@/types/common";
import type { PickerActivity, PickerCalendarDay, PickerCalendarStatus } from "@/services/workforce/directoryService";
import { HubChangeBanner, HubChangeDialog } from "@/modules/workforce/components/HubChangeDialog";
import styles from "./PickerDetailPage.module.css";

type Tab = "calendar" | "attendance" | "orders" | "documents";

const TABS: { id: Tab; label: string }[] = [
  { id: "calendar", label: "Work calendar" },
  { id: "attendance", label: "Hours, OT & breaks" },
  { id: "orders", label: "Order history" },
  { id: "documents", label: "KYC & documents" },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DAY_LABEL: Record<PickerCalendarStatus, string> = {
  present: "Present",
  present_ot: "Present + OT",
  half: "Half day",
  absent: "Absent",
  off: "Off",
  on_duty: "On duty",
  upcoming: "Booked",
};

function currentMonthKey(): string {
  return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 7);
}

function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y!, m! - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

function hm(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes || 0));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h <= 0) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

function time(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
}

function dateTime(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function dayTitle(key: string): string {
  return new Date(`${key}T00:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "2-digit", month: "short" });
}

function seconds(s: number | null): string {
  if (s == null) return "—";
  const m = Math.floor(s / 60);
  return m ? `${m}m ${s % 60}s` : `${s}s`;
}

function initials(name: string) {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

/** Ticks once a second while the picker is on duty so the live timers move between refetches. */
function useLiveClock(activity: PickerActivity | undefined) {
  const [now, setNow] = useState(() => Date.now());
  const live = Boolean(activity?.live.onDuty);
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [live]);
  if (!activity?.live.onDuty) return { shift: 0, breakLeft: 0, overrun: 0 };
  const drift = Math.max(0, Math.floor((now - Date.parse(activity.serverNow)) / 1000));
  const brk = activity.live.break;
  const total = brk ? brk.totalSeconds + (brk.onBreak ? drift : 0) : 0;
  return {
    shift: activity.live.shiftSeconds + drift,
    breakLeft: brk ? Math.max(0, brk.allowanceSeconds - total) : 0,
    overrun: brk ? Math.max(0, total - brk.allowanceSeconds) : 0,
  };
}

function WorkCalendar({ days, selected, onSelect }: {
  days: PickerCalendarDay[];
  selected: string | null;
  onSelect: (date: string | null) => void;
}) {
  if (days.length === 0) return <EmptyState title="No calendar data for this month" />;
  const first = new Date(`${days[0]!.date}T00:00:00Z`).getUTCDay();
  const lead = (first + 6) % 7;
  return (
    <div>
      <div className={styles.calGrid}>
        {WEEKDAYS.map((d) => <div key={d} className={styles.calHead}>{d}</div>)}
        {Array.from({ length: lead }, (_, i) => <div key={`lead-${i}`} />)}
        {days.map((day) => (
          <button
            key={day.date}
            type="button"
            className={styles.calCell}
            data-status={day.status}
            data-selected={selected === day.date}
            onClick={() => onSelect(selected === day.date ? null : day.date)}
            title={DAY_LABEL[day.status]}
          >
            <div className={styles.calTop}>
              <span className={styles.calDay}>{Number(day.date.slice(8))}</span>
              {day.overtimeMinutes > 0 ? <span className={styles.calOt}>OT</span> : null}
            </div>
            {day.workedMinutes > 0 ? <div className={styles.calHrs}>{hm(day.workedMinutes)}</div> : null}
            <div className={styles.calStatus}>{DAY_LABEL[day.status]}</div>
            {day.breakMinutes > 0 ? <div className={styles.calMeta}>☕ {hm(day.breakMinutes)}</div> : null}
            {day.breakOverrunMinutes > 0 ? <div className={styles.calOverrun}>+{hm(day.breakOverrunMinutes)} over</div> : null}
            {day.orders > 0 ? <div className={styles.calMeta}>{day.orders} orders</div> : null}
          </button>
        ))}
      </div>
      <div className={styles.legend}>
        {(["present", "present_ot", "half", "absent", "on_duty", "upcoming", "off"] as PickerCalendarStatus[]).map((s) => (
          <span key={s} className={styles.legendItem}>
            <span className={styles.legendDot} data-status={s} /> {DAY_LABEL[s]}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PickerDetailPage() {
  const { pickerId } = useParams<{ pickerId: string }>();
  const navigate = useNavigate();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canEdit = can("picker-dir", "edit");
  const [month, setMonth] = useState(currentMonthKey);
  const [tab, setTab] = useState<Tab>("calendar");
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [statusOpen, setStatusOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [linkQuery, setLinkQuery] = useState("");
  const [selectedHhdId, setSelectedHhdId] = useState("");

  const { data: picker, isLoading, isError, error, refetch } = usePickerDetail("picker", pickerId);
  const activityQuery = usePickerActivity(pickerId, month);
  const activity = activityQuery.data;
  const setStatus = useSetPersonStatus("picker");
  const operatorsQuery = useLinkableHhdOperators(pickerId, linkQuery, linkOpen);
  const linkHhd = useLinkPickerHhd(pickerId || "");
  const unlinkHhd = useUnlinkPickerHhd(pickerId || "");
  const live = useLiveClock(activity);

  const sessions = useMemo(() => {
    const rows = activity?.sessions ?? [];
    return selectedDay ? rows.filter((s) => s.date === selectedDay) : rows;
  }, [activity, selectedDay]);
  const orders = useMemo(() => {
    const rows = activity?.orders ?? [];
    return selectedDay ? rows.filter((o) => o.completedAt && dayKey(o.completedAt) === selectedDay) : rows;
  }, [activity, selectedDay]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !picker) {
    return (
      <div className={styles.wrap}>
        <Button size="sm" variant="ghost" onClick={() => navigate("/picker-dir")}>
          <ArrowLeft size={14} /> Back to picker directory
        </Button>
        <ErrorState message={(error as Error)?.message || "Picker not found."} onRetry={() => refetch()} />
      </div>
    );
  }

  const status = picker.status.label.toLowerCase();
  const suspended = status === "suspended" || status === "blocked";
  const brk = activity?.live.break ?? null;
  const onBreak = Boolean(brk?.onBreak);
  const summary = activity?.summary;

  function changeStatus(reason?: string) {
    if (!picker) return;
    setStatus.mutate(
      {
        id: picker.id,
        status: suspended ? { label: "Active", tone: "green" } : { label: "Suspended", tone: "red" },
        tab: suspended ? "Available" : "Suspended",
        note: reason,
      },
      {
        onSuccess: () => {
          pushToast(`${picker.name} — ${suspended ? "reactivated" : "suspended"}`, "success");
          setStatusOpen(false);
        },
        onError: (e) => pushToast((e as Error).message || "Couldn't update status", "error"),
      },
    );
  }

  const kpis: KpiStat[] = summary
    ? [
        { label: "Days present", value: String(summary.daysPresent) },
        { label: "Working hours", value: hm(summary.workedMinutes) },
        { label: "Overtime", value: hm(summary.overtimeMinutes), color: summary.overtimeMinutes ? "var(--brand)" : undefined },
        { label: "Break time", value: hm(summary.breakMinutes) },
        {
          label: "Break overrun",
          value: hm(summary.breakOverrunMinutes),
          color: summary.breakOverrunMinutes ? "var(--red-tx)" : undefined,
        },
        { label: "Orders picked", value: String(summary.ordersPicked) },
        { label: "Avg pick time", value: seconds(summary.avgPickSeconds) },
        { label: "Absent", value: String(summary.absentDays), color: summary.absentDays ? "var(--red-tx)" : undefined },
        { label: "Late days", value: String(summary.lateDays), color: summary.lateDays ? "var(--amber-tx)" : undefined },
      ]
    : [];

  return (
    <div className={styles.wrap}>
      <div className={styles.topBar}>
        <Button size="sm" variant="ghost" onClick={() => navigate("/picker-dir")}>
          <ArrowLeft size={14} /> Back to picker directory
        </Button>
      </div>

      <Card className={styles.profile}>
        <div className={styles.profileHeader}>
          <div className={styles.identity}>
            <div className={styles.avatar}>{initials(picker.name)}</div>
            <div>
              <div className={styles.name}>{picker.name}</div>
              <div className={styles.meta}>{picker.uniqueId || "—"}</div>
              <div className={styles.metaRow}>
                <span><MapPin size={12} /> {picker.locationLabel} · {picker.location}</span>
                {picker.contact && picker.contact !== "—" ? <span><Phone size={12} /> {picker.contact}</span> : null}
                {picker.shiftTime ? <span><Clock size={12} /> {picker.shiftName ? `${picker.shiftName} · ` : ""}{picker.shiftTime}</span> : null}
              </div>
            </div>
          </div>
          <div className={styles.headerRight}>
            <Badge label={picker.status.label} tone={picker.status.tone} />
            {canEdit ? (
              <Button size="sm" onClick={() => setHubOpen(true)}>
                <MapPin size={13} /> Change hub
              </Button>
            ) : null}
            {canEdit ? (
              <Button size="sm" variant={suspended ? "primary" : "danger"} onClick={() => setStatusOpen(true)}>
                {suspended ? <><UserCheck size={13} /> Reactivate</> : <><UserX size={13} /> Suspend</>}
              </Button>
            ) : null}
          </div>
        </div>
        <HubChangeBanner hubChange={picker.hubChange} />

        <div
          className={styles.liveRow}
          data-state={activity?.live.onDuty ? (onBreak ? (live.overrun > 0 ? "overrun" : "break") : "duty") : "off"}
        >
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Status</span>
            <span className={styles.liveValue}>
              {activity?.live.onDuty ? (onBreak ? (live.overrun > 0 ? "Break over limit" : "On break") : "On duty") : "Off duty"}
            </span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Checked in</span>
            <span className={styles.liveValue}>{time(activity?.live.checkInAt)}</span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Shift time</span>
            <span className={styles.liveTimer}>{activity?.live.onDuty ? clock(live.shift) : "—"}</span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}><Coffee size={11} /> Break left</span>
            <span className={styles.liveTimer}>
              {brk ? `${clock(live.breakLeft)} / ${hm(brk.allowanceSeconds / 60)}` : "—"}
            </span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Break overrun</span>
            <span className={`${styles.liveTimer} ${live.overrun > 0 ? styles.overrun : ""}`}>
              {activity?.live.onDuty ? (live.overrun > 0 ? `+${clock(live.overrun)}` : "—") : "—"}
            </span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Breaks taken</span>
            <span className={styles.liveValue}>{brk ? brk.breaksTaken : "—"}</span>
          </div>
        </div>

        {activity?.operational ? (
          <div className={styles.opsRow}>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>Online</span>
              <span className={styles.liveValue}>
                {activity.operational.online ? "Online" : "Offline"}
                {activity.operational.online && activity.operational.onlineSince ? (
                  <span className={styles.sub}> since {time(activity.operational.onlineSince)}</span>
                ) : null}
              </span>
            </div>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>Receiving orders</span>
              <span className={styles.liveValue}>{activity.operational.receivingOrders ? "Yes" : "No"}</span>
            </div>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>HSD device</span>
              <span className={styles.liveValue}>
                {activity.operational.device ? activity.operational.device.status : "Not assigned"}
              </span>
            </div>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>HSD link</span>
              <span className={styles.liveValue}>
                {picker.hhdLink
                  ? `${picker.hhdLink.name}${picker.hhdLink.mobile ? ` · ${picker.hhdLink.mobile}` : ""}`
                  : activity.hhdLinked
                    ? "Linked"
                    : "Not linked"}
              </span>
              {canEdit ? (
                <div className={styles.linkActions}>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelectedHhdId(picker.hhdUserId || "");
                      setLinkQuery("");
                      setLinkOpen(true);
                    }}
                  >
                    {picker.hhdLink || activity.hhdLinked ? "Change link" : "Link HSD"}
                  </Button>
                  {picker.hhdLink || activity.hhdLinked ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={unlinkHhd.isPending}
                      onClick={() =>
                        unlinkHhd.mutate(undefined, {
                          onSuccess: () => pushToast("HSD unlinked", "success"),
                          onError: (e) => pushToast((e as Error).message || "Couldn't unlink HSD", "error"),
                        })
                      }
                    >
                      Unlink
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>Today&apos;s shift</span>
              <span className={styles.liveValue}>
                {activity.operational.todayShift
                  ? `${activity.operational.todayShift.status}${activity.operational.todayShift.window ? ` · ${activity.operational.todayShift.window}` : ""}`
                  : "No shift today"}
              </span>
            </div>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>Active orders</span>
              <span className={styles.liveValue}>{activity.operational.orders.active}</span>
            </div>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>Completed today</span>
              <span className={styles.liveValue}>{activity.operational.orders.completedToday}</span>
            </div>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>Current assignment</span>
              <span className={styles.liveValue}>
                {activity.operational.orders.current
                  ? `${activity.operational.orders.current.orderId} · ${activity.operational.orders.current.status.replace(/_/g, " ")}`
                  : "—"}
              </span>
            </div>
            <div className={styles.liveItem}>
              <span className={styles.liveLabel}>Store</span>
              <span className={styles.liveValue}>{activity.operational.store ?? "—"}</span>
            </div>
          </div>
        ) : null}
      </Card>

      <div className={styles.monthBar}>
        <div className={styles.monthNav}>
          <Button size="sm" variant="ghost" onClick={() => { setMonth((m) => shiftMonth(m, -1)); setSelectedDay(null); }}>
            <ChevronLeft size={14} />
          </Button>
          <span className={styles.monthLabel}>{activity?.month ?? month}</span>
          <Button
            size="sm"
            variant="ghost"
            disabled={month >= currentMonthKey()}
            onClick={() => { setMonth((m) => shiftMonth(m, 1)); setSelectedDay(null); }}
          >
            <ChevronRight size={14} />
          </Button>
        </div>
        {selectedDay ? (
          <button type="button" className={styles.dayChip} onClick={() => setSelectedDay(null)}>
            Showing {dayTitle(selectedDay)} ✕
          </button>
        ) : null}
      </div>

      {activityQuery.isLoading ? <CardSkeleton /> : activityQuery.isError || !activity ? (
        <ErrorState message="Couldn't load picker activity." onRetry={() => activityQuery.refetch()} />
      ) : (
        <>
          <KpiStrip kpis={kpis} moduleId="picker-dir" />

          <div className={styles.tabs}>
            {TABS.map((t) => (
              <button key={t.id} type="button" className={styles.tabChip} data-active={t.id === tab} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          {tab === "calendar" ? (
            <Card className={styles.section}>
              <WorkCalendar
                days={activity.calendar}
                selected={selectedDay}
                onSelect={(d) => { setSelectedDay(d); if (d) setTab("attendance"); }}
              />
            </Card>
          ) : null}

          {tab === "attendance" ? (
            <Card className={styles.section}>
              <div className={styles.sectionHead}>
                <span className={styles.sectionTitle}>Shift sessions</span>
                <span className={styles.muted}>
                  {summary?.overrunBreaks
                    ? `${sessions.length} sessions · ${summary.overrunBreaks} break(s) over the limit (${hm(summary.breakOverrunMinutes)} not counted)`
                    : `${sessions.length} sessions`}
                </span>
              </div>
              {sessions.length === 0 ? <EmptyState title="No shift sessions in this period" /> : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Date</th><th>Shift</th><th>Check-in</th><th>Location</th><th>Check-out</th><th>Worked</th>
                        <th>Breaks</th><th>Break overrun</th><th>OT</th><th>Late</th><th>Orders</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((s) => (
                        <tr key={s.id}>
                          <td>{dayTitle(s.date)}</td>
                          <td>{s.shiftWindow ?? "—"}</td>
                          <td>{time(s.punchIn)}</td>
                          <td>
                            {s.locationReviewStatus === "pending_review" ? (
                              <Badge
                                label={s.locationSource === "recent_fix" ? "Saved location" : "Needs review"}
                                tone="amber"
                              />
                            ) : (
                              "On site"
                            )}
                          </td>
                          <td>
                            {s.punchOut ? time(s.punchOut) : <Badge label="On duty" tone="blue" />}
                            {s.checkoutType === "auto_shift_end" ? <div className={styles.sub}>Auto checkout</div> : null}
                          </td>
                          <td className={styles.strong}>{hm(s.workedMinutes)}</td>
                          <td>
                            <div className={styles.strong}>
                              {s.breaks.length ? `${hm(s.breakMinutes)} of ${hm(s.breakAllowanceMinutes)}` : "—"}
                            </div>
                            {s.breaks.map((b, i) => (
                              <div key={i} className={styles.sub}>
                                {time(b.startTime)} – {b.endTime ? time(b.endTime) : "now"} ({hm(b.minutes)})
                                {b.overrunMinutes > 0 ? <span className={styles.overrun}> · +{hm(b.overrunMinutes)} over</span> : null}
                              </div>
                            ))}
                          </td>
                          <td>
                            {s.breakOverrunMinutes > 0
                              ? <Badge label={`+${hm(s.breakOverrunMinutes)}`} tone="red" />
                              : "—"}
                          </td>
                          <td>{s.overtimeMinutes ? <Badge label={hm(s.overtimeMinutes)} tone="green" /> : "—"}</td>
                          <td>{s.lateByMinutes ? <span className={styles.late}>{hm(s.lateByMinutes)}</span> : "On time"}</td>
                          <td>{s.ordersCompleted || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          ) : null}

          {tab === "orders" ? (
            <Card className={styles.section}>
              <div className={styles.sectionHead}>
                <span className={styles.sectionTitle}>Picked orders</span>
                <span className={styles.muted}>
                  {orders.length} orders
                  {summary?.onTimePct != null ? ` · ${summary.onTimePct}% within target` : ""}
                  {summary?.unitsPicked ? ` · ${summary.unitsPicked} units` : ""}
                </span>
              </div>
              {!activity.hhdLinked ? (
                <EmptyState
                  title="No handheld linked"
                  description="Link an HSD operator above to track picked orders for this picker."
                />
              ) : orders.length === 0 ? <EmptyState title="No orders picked in this period" /> : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Order</th><th>Completed</th><th>Zone</th><th>Items / units</th>
                        <th>Pick time</th><th>Target</th><th>SLA</th><th>Bag</th><th>Rider</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className={styles.mono}>{o.orderId}</td>
                          <td>{dateTime(o.completedAt)}</td>
                          <td>{o.zone ?? "—"}</td>
                          <td>{o.items} / {o.units}</td>
                          <td>{seconds(o.pickSeconds)}</td>
                          <td>{seconds(o.targetSeconds)}</td>
                          <td>
                            {o.onTime == null ? "—" : <Badge label={o.onTime ? "On time" : "Late"} tone={o.onTime ? "green" : "red"} />}
                          </td>
                          <td className={styles.mono}>{o.bagId ?? "—"}</td>
                          <td>{o.riderName ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          ) : null}

          {tab === "documents" ? (
            <Card className={styles.section}>
              <div className={styles.sectionHead}>
                <span className={styles.sectionTitle}>Face verification</span>
                <Badge
                  label={picker.faceVerificationStatus.replace(/_/g, " ")}
                  tone={picker.faceVerificationStatus.includes("approved") ? "green" : picker.faceVerificationStatus.includes("rejected") ? "red" : "amber"}
                />
              </div>
              {picker.faceImageUrl ? <img src={picker.faceImageUrl} alt="Face" className={styles.face} /> : null}
              <div className={styles.sectionHead} style={{ marginTop: 14 }}>
                <span className={styles.sectionTitle}>KYC documents</span>
              </div>
              {picker.documents.length === 0 ? <EmptyState title="No documents uploaded yet" /> : (
                <div className={styles.docList}>
                  {picker.documents.map((d) => (
                    <div key={d._id} className={styles.docRow}>
                      <FileText size={13} />
                      <span className={styles.strong}>{d.type.toUpperCase()}{d.side ? ` · ${d.side}` : ""}</span>
                      <Badge label={d.status} tone={d.status === "approved" ? "green" : d.status === "rejected" ? "red" : "amber"} />
                      {d.url ? <a href={d.url} target="_blank" rel="noreferrer" className={styles.link}>View ↗</a> : null}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ) : null}
        </>
      )}

      <HubChangeDialog
        open={hubOpen}
        onOpenChange={setHubOpen}
        kind="picker"
        personId={picker.id}
        personName={picker.name}
        currentHub={picker.location}
        hubChange={picker.hubChange}
      />
      <WorkerStatusDialog
        open={statusOpen}
        onOpenChange={setStatusOpen}
        kind="picker"
        name={picker.name}
        suspending={!suspended}
        isLoading={setStatus.isPending}
        onConfirm={changeStatus}
      />

      <Dialog
        open={linkOpen}
        onOpenChange={setLinkOpen}
        title={`Link HSD · ${picker.name}`}
        description="Choose an active HSD operator account. Phone-based auto-link still runs when the handheld heartbeats with a matching mobile."
      >
        <div className={styles.linkDialog}>
          <input
            className={styles.linkSearch}
            value={linkQuery}
            onChange={(e) => setLinkQuery(e.target.value)}
            placeholder="Search by name or mobile"
            aria-label="Search HSD operators"
          />
          {operatorsQuery.isLoading ? (
            <p className={styles.muted}>Loading operators…</p>
          ) : operatorsQuery.isError ? (
            <p className={styles.muted}>{(operatorsQuery.error as Error).message || "Couldn't load operators"}</p>
          ) : (operatorsQuery.data?.length ?? 0) === 0 ? (
            <p className={styles.muted}>No unlinked HSD operators found.</p>
          ) : (
            <div className={styles.linkList} role="listbox" aria-label="HSD operators">
              {operatorsQuery.data!.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  className={styles.linkOption}
                  data-selected={selectedHhdId === op.id}
                  onClick={() => setSelectedHhdId(op.id)}
                >
                  <span className={styles.strong}>{op.name}</span>
                  <span className={styles.muted}>{op.mobile || "No mobile"} · {op.role}</span>
                </button>
              ))}
            </div>
          )}
          <div className={styles.linkDialogActions}>
            <Button size="sm" variant="ghost" onClick={() => setLinkOpen(false)}>Cancel</Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!selectedHhdId || linkHhd.isPending}
              onClick={() =>
                linkHhd.mutate(selectedHhdId, {
                  onSuccess: () => {
                    pushToast("HSD linked", "success");
                    setLinkOpen(false);
                  },
                  onError: (e) => pushToast((e as Error).message || "Couldn't link HSD", "error"),
                })
              }
            >
              {linkHhd.isPending ? "Linking…" : "Link operator"}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function dayKey(iso: string): string {
  return new Date(Date.parse(iso) + 330 * 60000).toISOString().slice(0, 10);
}
