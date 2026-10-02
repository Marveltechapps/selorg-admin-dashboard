import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Bike, Calendar, ChevronLeft, ChevronRight, MapPin, Phone, RefreshCw, UserCheck, UserX,
} from "lucide-react";
import {
  useAddRiderNote, useReviewRiderDocument, useRiderAccountStatus, useRiderHistory,
} from "@/modules/workforce/hooks/useDirectory";
import {
  ActivityTab, BulkTab, CashTab, EarningsTab, KycTab, OnlineTab, OrdersTab, OverviewTab, SupportTab, TrackingTab,
} from "@/modules/workforce/components/RiderDetailSections";
import { dateOnly, dateTime, hm, humanize, inr } from "@/modules/workforce/components/riderFormat";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat, Tone } from "@/types/common";
import type { RiderDocumentRecord, RiderHistory } from "@/services/workforce/riderDetailService";
import styles from "./RiderDetailPage.module.css";

type Tab = "overview" | "orders" | "bulk" | "online" | "earnings" | "cash" | "tracking" | "kyc" | "support" | "activity";

function currentMonthKey(): string {
  return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 7);
}

function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1 + delta, 1)).toISOString().slice(0, 7);
}

function monthTitle(key: string): string {
  return new Date(`${key}-01T00:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", month: "long", year: "numeric" });
}

function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

function initials(name: string) {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function accountTone(status: string): Tone {
  if (status === "ACTIVE") return "green";
  if (status === "PENDING" || status === "DOCS_REQUIRED") return "amber";
  if (status === "SUSPENDED" || status === "BLOCKED" || status === "REJECTED" || status === "DELETION_PENDING") return "red";
  return "grey";
}

/** Online timer that keeps ticking between refetches. */
function useOnlineSeconds(data: RiderHistory | undefined) {
  const [now, setNow] = useState(() => Date.now());
  const since = data?.live.isOnline ? data.live.onlineSince : null;
  useEffect(() => {
    if (!since) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [since]);
  return since ? Math.max(0, (now - Date.parse(since)) / 1000) : 0;
}

export function RiderDetailPage() {
  const { riderId } = useParams<{ riderId: string }>();
  const navigate = useNavigate();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canEdit = can("rider-dir", "edit");

  const [month, setMonth] = useState(currentMonthKey);
  const [tab, setTab] = useState<Tab>("overview");
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");
  const [rejectDoc, setRejectDoc] = useState<RiderDocumentRecord | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const id = riderId ?? "";
  const { data, isLoading, isError, error, refetch, isFetching } = useRiderHistory(riderId, month);
  const setStatus = useRiderAccountStatus(id);
  const reviewDoc = useReviewRiderDocument(id);
  const addNote = useAddRiderNote(id);
  const onlineSeconds = useOnlineSeconds(data);

  const back = (
    <Button size="sm" variant="ghost" onClick={() => navigate("/rider-dir")}>
      <ArrowLeft size={14} /> Back to rider directory
    </Button>
  );

  if (isLoading) return <CardSkeleton />;
  if (isError || !data) {
    const msg = (error as Error)?.message || "";
    return (
      <div className={styles.wrap}>
        <div className={styles.topBar}>{back}</div>
        <ErrorState
          message={/not found/i.test(msg)
            ? "No rider account found. Riders approved from the legacy queue get an account once they sign in to the rider app."
            : msg || "Couldn't load rider details."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { profile, live, summary } = data;
  const suspended = profile.status === "SUSPENDED" || profile.status === "BLOCKED";
  const liveState = live.isOnline ? (live.onBreak ? "break" : "online") : "off";

  function reactivate() {
    setStatus.mutate(
      { status: "ACTIVE" },
      {
        onSuccess: () => pushToast(`${profile.name} reactivated`, "success"),
        onError: (e) => pushToast((e as Error).message || "Couldn't reactivate rider", "error"),
      },
    );
  }

  function suspend() {
    setStatus.mutate(
      { status: "SUSPENDED", note: suspendReason.trim() },
      {
        onSuccess: () => {
          pushToast(`${profile.name} suspended`, "success");
          setSuspendOpen(false);
          setSuspendReason("");
        },
        onError: (e) => pushToast((e as Error).message || "Couldn't suspend rider", "error"),
      },
    );
  }

  function approveDoc(doc: RiderDocumentRecord) {
    setReviewingId(doc._id);
    reviewDoc.mutate(
      { docId: doc._id, action: "approve" },
      {
        onSuccess: () => pushToast("Document approved", "success"),
        onError: (e) => pushToast((e as Error).message || "Couldn't approve document", "error"),
        onSettled: () => setReviewingId(null),
      },
    );
  }

  function confirmReject() {
    if (!rejectDoc) return;
    setReviewingId(rejectDoc._id);
    reviewDoc.mutate(
      { docId: rejectDoc._id, action: "reject", reason: rejectReason.trim() },
      {
        onSuccess: () => {
          pushToast("Document rejected — rider notified", "success");
          setRejectDoc(null);
          setRejectReason("");
        },
        onError: (e) => pushToast((e as Error).message || "Couldn't reject document", "error"),
        onSettled: () => setReviewingId(null),
      },
    );
  }

  const kpis: KpiStat[] = [
    { label: "Delivered", value: String(summary.delivered) },
    { label: "Rider cancels", value: String(summary.riderCancelled), color: summary.riderCancelled ? "var(--red-tx)" : undefined },
    { label: "Failed", value: String(summary.failed), color: summary.failed ? "var(--red-tx)" : undefined },
    { label: "On-time", value: summary.onTimePct != null ? `${summary.onTimePct}%` : "—" },
    { label: "Avg delivery", value: summary.avgDeliveryMinutes != null ? hm(summary.avgDeliveryMinutes) : "—" },
    { label: "Avg rating", value: summary.avgRating != null ? `${summary.avgRating.toFixed(1)} ★` : "—" },
    { label: "Distance", value: `${summary.distanceKm} km` },
    { label: "Earnings", value: inr(summary.earnings), color: "var(--brand)" },
    { label: "COD collected", value: inr(summary.codCollected) },
    { label: "Online time", value: hm(summary.onlineMinutes) },
    { label: "Active days", value: String(summary.activeDays) },
  ];

  const pendingDocs = data.documents.filter((d) => !d.superseded && d.status === "pending").length;
  const openTickets = data.support.tickets.filter((t) => !["resolved", "closed"].includes(t.status)).length;
  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: "overview", label: "Overview" },
    { id: "orders", label: "Orders", count: data.orders.length },
    ...(profile.vehicle.deliveryMode === "bulk" || data.bulkBatches.length ? [{ id: "bulk" as Tab, label: "Bulk batches", count: data.bulkBatches.length }] : []),
    { id: "online", label: "Online & shifts", count: data.sessions.length },
    { id: "earnings", label: "Earnings & payouts" },
    { id: "cash", label: "COD cash", count: data.cashLedger.length },
    { id: "tracking", label: "Tracking" },
    { id: "kyc", label: "Onboarding & KYC", count: pendingDocs || undefined },
    { id: "support", label: "Support", count: openTickets || undefined },
    { id: "activity", label: "Activity log", count: data.activity.length },
  ];

  return (
    <div className={styles.wrap}>
      <div className={styles.topBar}>
        {back}
        <Button size="sm" variant="ghost" onClick={() => refetch()} isLoading={isFetching}>
          <RefreshCw size={13} /> Refresh
        </Button>
      </div>

      <Card className={styles.profile}>
        <div className={styles.profileHeader}>
          <div className={styles.identity}>
            <div className={styles.avatar}>
              {profile.photoUrl ? <img src={profile.photoUrl} alt={profile.name} /> : initials(profile.name)}
            </div>
            <div>
              <div className={styles.name}>
                {profile.name}
                <Badge label={humanize(profile.status)} tone={accountTone(profile.status)} />
              </div>
              <div className={styles.meta}>{profile.uniqueId || "—"}</div>
              <div className={styles.metaRow}>
                <span><MapPin size={12} /> {profile.hub.name ?? profile.hub.key ?? "No hub"}</span>
                {profile.phone ? <span><Phone size={12} /> {profile.phone}</span> : null}
                {profile.vehicle.type ? (
                  <span>
                    <Bike size={12} /> {humanize(profile.vehicle.type)}
                    {profile.vehicle.registration ? ` · ${profile.vehicle.registration}` : ""}
                    {profile.vehicle.deliveryMode === "bulk" ? " · Bulk" : ""}
                  </span>
                ) : null}
                <span><Calendar size={12} /> Joined {dateOnly(profile.joinedAt)}</span>
              </div>
            </div>
          </div>
          {canEdit ? (
            <div className={styles.headerRight}>
              {suspended ? (
                <Button size="sm" variant="primary" isLoading={setStatus.isPending} onClick={reactivate}>
                  <UserCheck size={13} /> Reactivate
                </Button>
              ) : (
                <Button size="sm" variant="danger" onClick={() => setSuspendOpen(true)}>
                  <UserX size={13} /> Suspend
                </Button>
              )}
            </div>
          ) : null}
        </div>

        {suspended && profile.statusReason ? <div className={styles.reason}>Suspension reason: {profile.statusReason}</div> : null}

        <div className={styles.liveRow} data-state={liveState}>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Status</span>
            <span className={styles.liveValue}>{live.isOnline ? (live.onBreak ? "On break" : "Online") : "Offline"}</span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Online for</span>
            <span className={styles.liveTimer}>{live.isOnline && live.onlineSince ? clock(onlineSeconds) : "—"}</span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Active job</span>
            <span className={styles.liveValue}>
              {live.activeBatchId
                ? `Batch ${live.activeBatchId}`
                : live.activeOrderId
                  ? data.orders.find((o) => o.id === live.activeOrderId)?.orderNumber ?? "On delivery"
                  : "—"}
            </span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Battery</span>
            <span className={styles.liveValue}>{live.batteryLevel != null ? `${Math.round(live.batteryLevel)}%` : "—"}</span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Last location</span>
            <span className={styles.liveValue}>
              {live.lastLocation ? (
                <a className={styles.link} href={`https://www.google.com/maps?q=${live.lastLocation.latitude},${live.lastLocation.longitude}`} target="_blank" rel="noreferrer">
                  {dateTime(live.lastLocation.at)}
                </a>
              ) : "—"}
            </span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Cash in hand</span>
            <span className={styles.liveValue} style={data.payout.cashInHand ? { color: "var(--red-tx)" } : undefined}>{inr(data.payout.cashInHand)}</span>
          </div>
          <div className={styles.liveItem}>
            <span className={styles.liveLabel}>Wallet balance</span>
            <span className={styles.liveValue}>{inr(data.payout.wallet.available)}</span>
          </div>
        </div>
      </Card>

      <div className={styles.monthBar}>
        <div className={styles.monthNav}>
          <Button size="sm" variant="ghost" onClick={() => setMonth((m) => shiftMonth(m, -1))} aria-label="Previous month">
            <ChevronLeft size={14} />
          </Button>
          <span className={styles.monthLabel}>{monthTitle(month)}</span>
          <Button size="sm" variant="ghost" disabled={month >= currentMonthKey()} onClick={() => setMonth((m) => shiftMonth(m, 1))} aria-label="Next month">
            <ChevronRight size={14} />
          </Button>
        </div>
        <span className={styles.muted}>Month figures below; wallet, cash in hand and documents are current.</span>
      </div>

      <KpiStrip kpis={kpis} moduleId="rider-dir" />

      <div className={styles.tabs}>
        {tabs.map((t) => (
          <button key={t.id} type="button" className={styles.tabChip} data-active={t.id === tab} onClick={() => setTab(t.id)}>
            {t.label}
            {t.count ? <span className={styles.tabCount}>{t.count}</span> : null}
          </button>
        ))}
      </div>

      {tab === "overview" ? <OverviewTab data={data} /> : null}
      {tab === "orders" ? <OrdersTab data={data} /> : null}
      {tab === "bulk" ? <BulkTab data={data} /> : null}
      {tab === "online" ? <OnlineTab data={data} /> : null}
      {tab === "earnings" ? <EarningsTab data={data} /> : null}
      {tab === "cash" ? <CashTab data={data} /> : null}
      {tab === "tracking" ? <TrackingTab data={data} /> : null}
      {tab === "kyc" ? (
        <KycTab
          data={data}
          canEdit={canEdit}
          reviewingId={reviewingId}
          onApprove={approveDoc}
          onReject={(doc) => { setRejectDoc(doc); setRejectReason(""); }}
        />
      ) : null}
      {tab === "support" ? <SupportTab data={data} /> : null}
      {tab === "activity" ? (
        <ActivityTab
          data={data}
          canEdit={canEdit}
          notePending={addNote.isPending}
          onAddNote={(note) => addNote.mutateAsync(note)
            .then(() => pushToast("Note added", "success"))
            .catch((e) => { pushToast((e as Error).message || "Couldn't add note", "error"); throw e; })}
        />
      ) : null}

      <Dialog
        open={suspendOpen}
        onOpenChange={(v) => { if (!v) setSuspendOpen(false); }}
        title={`Suspend ${profile.name}?`}
        description="The rider is taken offline immediately and can't sign in or receive orders until reactivated."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSuspendOpen(false)}>Cancel</Button>
            <Button variant="danger" isLoading={setStatus.isPending} disabled={!suspendReason.trim()} onClick={suspend}>
              <UserX size={13} /> Suspend rider
            </Button>
          </>
        }
      >
        <textarea
          className={styles.textarea}
          placeholder="Reason for suspension (required, recorded in the activity log)"
          value={suspendReason}
          maxLength={500}
          onChange={(e) => setSuspendReason(e.target.value)}
        />
        {data.payout.cashInHand ? (
          <div className={styles.reason} style={{ marginTop: 10 }}>
            Rider is holding {inr(data.payout.cashInHand)} in undeposited COD cash.
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={!!rejectDoc}
        onOpenChange={(v) => { if (!v) setRejectDoc(null); }}
        title="Reject document"
        description="The rider is notified in the app and asked to re-upload."
        footer={
          <>
            <Button variant="ghost" onClick={() => setRejectDoc(null)}>Cancel</Button>
            <Button variant="danger" isLoading={reviewDoc.isPending} disabled={!rejectReason.trim()} onClick={confirmReject}>
              Reject
            </Button>
          </>
        }
      >
        <textarea
          className={styles.textarea}
          placeholder="Reason, e.g. image is blurry, name doesn't match"
          value={rejectReason}
          maxLength={300}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Dialog>
    </div>
  );
}
