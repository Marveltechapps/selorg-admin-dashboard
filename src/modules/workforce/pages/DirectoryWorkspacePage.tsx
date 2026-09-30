import { useEffect, useMemo, useState } from "react";
import { UserX, UserCheck, Phone, MapPin, FileText, ShieldCheck, ShieldX, Clock, Package } from "lucide-react";
import { LiveGpsMap } from "@/modules/riders/components/LiveGpsMap";
import { useDirectory, usePickerDetail, useSetPersonStatus } from "@/modules/workforce/hooks/useDirectory";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat } from "@/types/common";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { ModuleId } from "@/constants/nav";
import styles from "./DirectoryWorkspacePage.module.css";

const MODULE_BY_KIND: Record<WorkerKind, ModuleId> = { rider: "rider-dir", picker: "picker-dir" };
const REACTIVATE_TAB: Record<WorkerKind, string> = { rider: "Available", picker: "Available" };

const DOC_LABELS: Record<string, string> = {
  aadhaar_front: "Aadhaar – Front",
  aadhaar_back: "Aadhaar – Back",
  pan: "PAN Card",
  selfie: "Selfie / Photo ID",
  bank_passbook: "Bank Passbook",
  address_proof: "Address Proof",
  other: "Other Document",
};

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

function initials(name: string) {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function docLabel(type: string, side?: string | null): string {
  const key = side ? `${type}_${side}` : type;
  return DOC_LABELS[key] ?? DOC_LABELS[type] ?? type.toUpperCase();
}

function docTone(status: string): "green" | "red" | "amber" {
  const s = normStatus(status);
  if (s === "approved") return "green";
  if (s === "rejected") return "red";
  return "amber";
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

function formatWhen(iso?: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function formatMinutes(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes || 0));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours <= 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
}

function PickerDuty({ person, now }: { person: WorkforcePerson; now: number }) {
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
          <span>Online <span className={styles.timerValue}>{formatElapsed(person.onlineSince, now)}</span></span>
        ) : (
          <span>{person.isOnline ? "Online" : "Offline"}</span>
        )}
      </div>
    </div>
  );
}

function faceTone(status: string): "green" | "red" | "amber" {
  const s = normStatus(status);
  if (s === "approved" || s === "overridden_approved") return "green";
  if (s === "rejected" || s === "overridden_rejected") return "red";
  return "amber";
}

function DocPreviewModal({ url, name, onClose }: { url: string; name: string; onClose: () => void }) {
  const isPdf = url.toLowerCase().includes(".pdf");
  return (
    <Dialog
      open
      onOpenChange={(v) => { if (!v) onClose(); }}
      title={name}
      description="Document preview"
      footer={
        <a href={url} target="_blank" rel="noreferrer" className={styles.modalDocLink} style={{ fontSize: 13, fontWeight: 700 }}>
          Open original ↗
        </a>
      }
    >
      <div className={styles.docPreviewWrap}>
        {isPdf ? (
          <iframe src={url} className={styles.docPreviewFrame} title={name} />
        ) : (
          <img src={url} alt={name} className={styles.docPreviewImg} />
        )}
      </div>
    </Dialog>
  );
}

function PickerDetailModal({
  open, onClose, personId, kind, canEdit, onToggleSuspend, suspendPending, now,
}: {
  open: boolean;
  onClose: () => void;
  personId: string;
  kind: WorkerKind;
  canEdit: boolean;
  onToggleSuspend: () => void;
  suspendPending: boolean;
  now: number;
}) {
  const { data: detail, isLoading } = usePickerDetail(kind, open ? personId : undefined);
  const [previewDoc, setPreviewDoc] = useState<{ url: string; name: string } | null>(null);

  const suspended = detail ? isSuspended(detail) : false;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => { if (!v) onClose(); }}
      title={detail?.name ?? (kind === "rider" ? "Rider details" : "Picker details")}
      description={detail ? `${detail.locationLabel} · ${detail.location}` : "Loading…"}
      footer={
        canEdit && detail ? (
          <Button
            variant={suspended ? "primary" : "danger"}
            isLoading={suspendPending}
            onClick={onToggleSuspend}
          >
            {suspended ? <><UserCheck size={14} /> Reactivate</> : <><UserX size={14} /> Suspend</>}
          </Button>
        ) : null
      }
    >
      {isLoading || !detail ? (
        <div className={styles.modalLoading}>Loading {kind === "rider" ? "rider" : "picker"} details…</div>
      ) : (
        <div className={styles.modalBody}>

          {/* ── Header ── */}
          <div className={styles.modalHeader}>
            <div className={styles.modalAvatar}>{initials(detail.name)}</div>
            <div className={styles.modalHeaderInfo}>
              <div className={styles.modalName}>{detail.name}</div>
              <div className={styles.publicId}>{detail.uniqueId || "—"}</div>
              <Badge label={detail.status.label} tone={detail.status.tone} />
            </div>
          </div>

          {/* ── Info fields ── */}
          <div className={styles.modalFields}>
            <div className={styles.modalField}>
              <MapPin size={13} className={styles.modalFieldIcon} />
              <span className={styles.modalFieldLabel}>{detail.locationLabel}</span>
              <span className={styles.modalFieldValue}>{detail.location}</span>
            </div>
            {detail.contact && detail.contact !== "—" ? (
              <div className={styles.modalField}>
                <Phone size={13} className={styles.modalFieldIcon} />
                <span className={styles.modalFieldLabel}>Phone</span>
                <span className={styles.modalFieldValue}>{detail.contact}</span>
              </div>
            ) : null}
            {detail.vehicle ? (
              <div className={styles.modalField}>
                <Clock size={13} className={styles.modalFieldIcon} />
                <span className={styles.modalFieldLabel}>Vehicle</span>
                <span className={styles.modalFieldValue}>{detail.vehicle}</span>
              </div>
            ) : null}
            {kind === "picker" && isPicking(detail) ? (
              <div className={styles.modalField}>
                <Clock size={13} className={styles.modalFieldIcon} />
                <span className={styles.modalFieldLabel}>Shift</span>
                <span className={styles.modalFieldValue}>{shiftLabel(detail)}</span>
              </div>
            ) : null}
            <div className={styles.modalField}>
              <Clock size={13} className={styles.modalFieldIcon} />
              <span className={styles.modalFieldLabel}>Online</span>
              <span className={styles.modalFieldValue}>
                {detail.isOnline && detail.onlineSince ? (
                  <span className={styles.timerValue}>{formatElapsed(detail.onlineSince, now)}</span>
                ) : detail.isOnline ? "Online" : "Offline"}
              </span>
            </div>
          </div>

          {kind === "rider" ? (
            <>
              <div className={styles.modalSection}>
                <div className={styles.modalSectionTitle}>
                  Tracking
                  <span className={styles.modalDocCount}>{detail.tracking?.length ?? 0} pings</span>
                </div>
                {detail.tracking && detail.tracking.length > 0 && detail.tracking[0].latitude != null ? (
                  <>
                    <div className={styles.trackMap}>
                      <LiveGpsMap
                        height={200}
                        positions={[{
                          riderId: detail.name,
                          lat: detail.tracking[0].latitude,
                          lng: detail.tracking[0].longitude,
                          ts: detail.tracking[0].recordedAt ? new Date(detail.tracking[0].recordedAt).getTime() : now,
                        }]}
                      />
                    </div>
                    <div className={styles.modalDocList}>
                      {detail.tracking.slice(0, 8).map((point, index) => (
                        <div key={`${point.recordedAt ?? "ping"}-${index}`} className={styles.modalDocRow}>
                          <MapPin size={13} className={styles.modalFieldIcon} />
                          <span className={styles.modalDocName}>
                            {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}
                          </span>
                          <span className={styles.recordMeta}>{formatWhen(point.recordedAt)}</span>
                          <a
                            className={styles.modalDocLink}
                            href={`https://www.google.com/maps?q=${point.latitude},${point.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Map
                          </a>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className={styles.modalEmpty}>No location pings yet.</div>
                )}
              </div>

              <div className={styles.modalSection}>
                <div className={styles.modalSectionTitle}>
                  Orders
                  <span className={styles.modalDocCount}>{detail.orders?.length ?? 0}</span>
                </div>
                {(detail.orders ?? []).length === 0 ? (
                  <div className={styles.modalEmpty}>No orders yet.</div>
                ) : (
                  <div className={styles.modalDocList}>
                    {(detail.orders ?? []).slice(0, 12).map((order) => (
                      <div key={order.id} className={styles.recordCard}>
                        <div className={styles.modalDocRow}>
                          <Package size={13} className={styles.modalFieldIcon} />
                          <span className={styles.modalDocName}>{order.orderNumber}</span>
                          <Badge label={order.riderStage.replace(/_/g, " ")} tone="blue" />
                          <span className={styles.recordMeta}>{order.total}</span>
                        </div>
                        <div className={styles.recordMeta}>{order.customerName} · {order.address}</div>
                        <div className={styles.recordMeta}>
                          {order.status}
                          {order.acceptedAt ? ` · Accepted ${formatWhen(order.acceptedAt)}` : ""}
                          {order.pickedUpAt ? ` · Picked up ${formatWhen(order.pickedUpAt)}` : ""}
                          {order.deliveredAt ? ` · Delivered ${formatWhen(order.deliveredAt)}` : ""}
                          {order.cancelledAt ? ` · Cancelled ${formatWhen(order.cancelledAt)}` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.modalSection}>
                <div className={styles.modalSectionTitle}>
                  Online records
                  <span className={styles.modalDocCount}>{detail.sessions?.length ?? 0}</span>
                </div>
                {(detail.sessions ?? []).length === 0 ? (
                  <div className={styles.modalEmpty}>No online sessions yet.</div>
                ) : (
                  <div className={styles.modalDocList}>
                    {(detail.sessions ?? []).slice(0, 10).map((session) => (
                      <div key={session.id} className={styles.modalDocRow}>
                        <Clock size={13} className={styles.modalFieldIcon} />
                        <span className={styles.modalDocName}>
                          {formatWhen(session.punchIn)} – {session.punchOut ? formatWhen(session.punchOut) : "now"}
                        </span>
                        <span className={styles.recordMeta}>{formatMinutes(session.minutes)}</span>
                        <span className={styles.recordMeta}>{session.ordersCompleted} orders</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}

          {/* ── Stats ── */}
          <div className={styles.modalStatsGrid}>
            {detail.stats.map((s) => (
              <div key={s.label} className={styles.modalStat}>
                <span className={styles.modalStatValue}>{s.value}</span>
                <span className={styles.modalStatLabel}>{s.label}</span>
              </div>
            ))}
          </div>

          {/* ── Face verification ── */}
          <div className={styles.modalSection}>
            <div className={styles.modalSectionTitle}>Face Verification</div>
            <div className={styles.modalFaceRow}>
              {detail.faceImageUrl ? (
                <button
                  type="button"
                  className={styles.modalFaceThumb}
                  onClick={() => setPreviewDoc({ url: detail.faceImageUrl!, name: "Face photo" })}
                  title="Click to preview"
                >
                  <img src={detail.faceImageUrl} alt="Face photo" className={styles.modalFaceImg} />
                </button>
              ) : (
                <div className={styles.modalFacePlaceholder}>No photo</div>
              )}
              <Badge
                label={detail.faceVerificationStatus.replace(/_/g, " ")}
                tone={faceTone(detail.faceVerificationStatus)}
              />
            </div>
          </div>

          {/* ── KYC Documents ── */}
          <div className={styles.modalSection}>
            <div className={styles.modalSectionTitle}>
              KYC Documents
              <span className={styles.modalDocCount}>
                {detail.documents.filter((d) => normStatus(d.status) === "approved").length} / {detail.documents.length} approved
              </span>
            </div>
            {detail.documents.length === 0 ? (
              <div className={styles.modalEmpty}>No documents uploaded yet.</div>
            ) : (
              <div className={styles.modalDocList}>
                {detail.documents.map((doc) => (
                  <div key={doc._id} className={styles.modalDocRow}>
                    <FileText size={13} className={styles.modalFieldIcon} />
                    <span className={styles.modalDocName}>{docLabel(doc.type, doc.side)}</span>
                    <Badge label={doc.status} tone={docTone(doc.status)} />
                    {doc.url ? (
                      <button
                        type="button"
                        className={styles.modalDocLink}
                        onClick={() => setPreviewDoc({ url: doc.url!, name: docLabel(doc.type, doc.side) })}
                      >
                        View
                      </button>
                    ) : null}
                    {doc.rejectionReason ? (
                      <span className={styles.modalDocReject}>{doc.rejectionReason}</span>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Verification summary icons ── */}
          <div className={styles.modalVerifSummary}>
            <div className={styles.modalVerifRow}>
              {detail.faceVerificationStatus === "approved" || detail.faceVerificationStatus === "overridden_approved"
                ? <ShieldCheck size={14} className={styles.verifPass} />
                : <ShieldX size={14} className={styles.verifFail} />}
              <span>Face verified</span>
            </div>
            <div className={styles.modalVerifRow}>
              {detail.documents.length > 0 && detail.documents.every((d) => normStatus(d.status) === "approved")
                ? <ShieldCheck size={14} className={styles.verifPass} />
                : <ShieldX size={14} className={styles.verifFail} />}
              <span>All KYC documents approved</span>
            </div>
          </div>

        </div>
      )}

      {previewDoc && (
        <DocPreviewModal
          url={previewDoc.url}
          name={previewDoc.name}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </Dialog>
  );
}

export function DirectoryWorkspacePage({ kind }: { kind: WorkerKind }) {
  const moduleId = MODULE_BY_KIND[kind];
  const config = WORKFORCE_CONFIGS[moduleId];
  const { data: people, isLoading, isError, refetch } = useDirectory(kind);
  const setStatus = useSetPersonStatus(kind);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const tabs = config?.tabs ?? ["All"];
  const [tab, setTab] = useState(tabs[0]);
  const [detailId, setDetailId] = useState<string | undefined>(undefined);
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

  function toggleSuspend(person: WorkforcePerson) {
    const suspending = !isSuspended(person);
    setStatus.mutate(
      {
        id: person.id,
        status: suspending ? { label: "Suspended", tone: "red" } : { label: "Active", tone: "green" },
        tab: suspending ? "Suspended" : REACTIVATE_TAB[kind],
      },
      {
        onSuccess: () => pushToast(`${person.name} — ${suspending ? "suspended" : "reactivated"}`, "success"),
        onError: () => pushToast("Couldn't update status", "error"),
      }
    );
  }

  const detailPerson = detailId ? people.find((p) => p.id === detailId) : undefined;

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={liveKpis} moduleId={moduleId} />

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
              onClick={() => setDetailId(person.id)}
              style={{ cursor: "pointer" }}
            >
              <div className={styles.cardHeader}>
                <div className={styles.cardHeaderBody}>
                  <div className={styles.name}>{person.name}</div>
                  <div className={styles.publicId}>{person.uniqueId || "—"}</div>
                  <div className={styles.locationLine}>
                    {person.locationLabel} · {person.location}
                  </div>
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
                    isLoading={setStatus.isPending}
                    onClick={() => toggleSuspend(person)}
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

      {detailId && detailPerson ? (
        <PickerDetailModal
          open={!!detailId}
          onClose={() => setDetailId(undefined)}
          personId={detailId}
          kind={kind}
          canEdit={canEdit}
          onToggleSuspend={() => { toggleSuspend(detailPerson); setDetailId(undefined); }}
          suspendPending={setStatus.isPending}
          now={now}
        />
      ) : null}
    </div>
  );
}
