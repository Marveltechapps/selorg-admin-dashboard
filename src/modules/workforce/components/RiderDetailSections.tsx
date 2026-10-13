import { Fragment, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CheckCircle2, FileText, MapPin, Smartphone, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Tone } from "@/types/common";
import type {
  RiderHistory, RiderHistoryOrder, RiderOrderOutcome, RiderDocumentRecord,
} from "@/services/workforce/riderDetailService";
import { RiderTrailMap } from "./RiderTrailMap";
import { dateOnly, dateTime, dayTitle, hm, humanize, inr, timeOnly } from "./riderFormat";
import styles from "../pages/RiderDetailPage.module.css";

function statusTone(s: string | null | undefined): Tone {
  const v = String(s || "").toLowerCase();
  if (["approved", "verified", "completed", "delivered", "paid", "resolved", "closed", "confirmed", "reconciled", "active", "overridden_approved"].includes(v)) return "green";
  if (["rejected", "failed", "cancelled", "disputed", "suspended", "blocked", "no_show", "overridden_rejected"].includes(v)) return "red";
  if (["in_progress", "started", "in_transit", "dispatched", "online", "on_duty", "assigned"].includes(v)) return "blue";
  if (["pending", "under_review", "open", "waiting_for_customer", "loading", "ready", "draft"].includes(v)) return "amber";
  return "grey";
}

function StatusBadge({ value }: { value: string | null | undefined }) {
  return <Badge label={humanize(value)} tone={statusTone(value)} />;
}

const OUTCOME: Record<RiderOrderOutcome, { label: string; tone: Tone }> = {
  delivered: { label: "Delivered", tone: "green" },
  failed: { label: "Delivery failed", tone: "red" },
  rider_cancelled: { label: "Cancelled by rider", tone: "red" },
  in_progress: { label: "In progress", tone: "blue" },
  customer_cancelled: { label: "Customer cancelled", tone: "grey" },
  offered: { label: "Offered", tone: "amber" },
};

const CANCEL_REASONS: Record<string, string> = {
  unreachable: "Customer not reachable",
  refused: "Customer refused delivery",
  address: "Wrong or incomplete address",
  asked: "Customer asked to cancel",
  vehicle: "Vehicle breakdown / safety issue",
  other: "Other reason",
};

const DOC_LABELS: Record<string, string> = {
  aadhar: "Aadhaar", aadhaar: "Aadhaar", pan: "PAN card", dl: "Driving licence", rc: "Vehicle RC", ins: "Vehicle insurance",
  selfie: "Selfie", bank_passbook: "Bank passbook", address_proof: "Address proof",
};

function docLabel(d: { type: string; side: string | null }) {
  const name = DOC_LABELS[d.type] ?? d.type.toUpperCase();
  return d.side ? `${name} · ${d.side}` : name;
}

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <>
      <span className={styles.fieldLabel}>{label}</span>
      <span className={styles.fieldValue}>{value ?? "—"}</span>
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <div className={styles.stat}>
      <span className={`${styles.statValue} ${tone ? styles[tone] : ""}`}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}

// ─── Overview ─────────────────────────────────────────────────────────────────

export function OverviewTab({ data }: { data: RiderHistory }) {
  const { profile, lifetime, daily, devices } = data;
  return (
    <>
      <Card className={styles.section}>
        <div className={styles.sectionHead}><span className={styles.sectionTitle}>Lifetime performance</span></div>
        <div className={styles.statGrid}>
          <Stat label="Total trips" value={String(lifetime.totalTrips)} />
          <Stat label="Orders delivered" value={String(lifetime.delivered)} />
          <Stat label="Rating" value={lifetime.rating != null ? `${lifetime.rating.toFixed(1)} ★ (${lifetime.ratingCount})` : "—"} />
          <Stat label="On-time" value={lifetime.onTimePct != null ? `${lifetime.onTimePct}%` : "—"} />
          <Stat label="Lifetime earnings" value={inr(lifetime.totalEarnings)} />
        </div>
      </Card>

      <div className={styles.grid2}>
        <Card className={styles.section}>
          <div className={styles.sectionHead}><span className={styles.sectionTitle}>Personal details</span></div>
          <div className={styles.fields}>
            <Field label="Phone" value={profile.phone} />
            <Field label="Alternate phone" value={profile.altPhone} />
            <Field label="Email" value={profile.email} />
            <Field label="Login method" value={humanize(profile.loginMethod)} />
            <Field label="Gender" value={humanize(profile.gender)} />
            <Field label="Date of birth" value={profile.dob ? `${dateOnly(profile.dob)}${profile.age ? ` (${profile.age} yrs)` : ""}` : profile.age ? `${profile.age} yrs` : "—"} />
            <Field label="Address" value={profile.address} />
            <Field
              label="Emergency contact"
              value={profile.emergencyContact
                ? `${profile.emergencyContact.name ?? ""}${profile.emergencyContact.relation ? ` (${profile.emergencyContact.relation})` : ""} · ${profile.emergencyContact.phone ?? "—"}`
                : "—"}
            />
          </div>
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}><span className={styles.sectionTitle}>Work details</span></div>
          <div className={styles.fields}>
            <Field label="Hub" value={profile.hub.name ? `${profile.hub.name} (${profile.hub.key})` : profile.hub.key} />
            <Field label="Hub address" value={profile.hub.address} />
            <Field label="Vehicle" value={profile.vehicle.type ? `${humanize(profile.vehicle.type)}${profile.vehicle.registration ? ` · ${profile.vehicle.registration}` : ""}` : "—"} />
            <Field label="Delivery mode" value={profile.vehicle.deliveryMode === "bulk" ? "Bulk (multi-drop)" : "Standard"} />
            <Field label="App language" value={profile.language.toUpperCase()} />
            <Field label="Joined" value={dateOnly(profile.joinedAt)} />
            <Field label="Approved" value={dateOnly(profile.approvedAt)} />
            <Field label="Last seen" value={dateTime(profile.lastSeenAt)} />
            {profile.deletionRequestedAt ? (
              <Field label="Deletion requested" value={<span className={styles.bad}>{dateTime(profile.deletionRequestedAt)} · {profile.deletionReason || "No reason"}</span>} />
            ) : null}
          </div>
        </Card>
      </div>

      <Card className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.sectionTitle}>Day-by-day ({data.month})</span>
          <span className={styles.muted}>{daily.length} active days</span>
        </div>
        {daily.length === 0 ? <EmptyState title="No activity this month" /> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr><th>Date</th><th>Online</th><th>Delivered</th><th>Cancelled</th><th>Failed</th><th>Distance</th><th>COD collected</th><th>Earnings</th></tr>
              </thead>
              <tbody>
                {daily.map((d) => (
                  <tr key={d.date}>
                    <td className={styles.strong}>{dayTitle(d.date)}</td>
                    <td>{d.onlineMinutes ? hm(d.onlineMinutes) : "—"}</td>
                    <td>{d.deliveries || "—"}</td>
                    <td className={d.cancelled ? styles.bad : undefined}>{d.cancelled || "—"}</td>
                    <td className={d.failed ? styles.bad : undefined}>{d.failed || "—"}</td>
                    <td>{d.distanceKm ? `${d.distanceKm.toFixed(1)} km` : "—"}</td>
                    <td>{d.cod ? inr(d.cod) : "—"}</td>
                    <td className={styles.strong}>{d.earnings ? inr(d.earnings) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className={styles.section}>
        <div className={styles.sectionHead}><span className={styles.sectionTitle}>Devices</span></div>
        {devices.length === 0 ? <EmptyState title="No registered devices" /> : (
          <div className={styles.list}>
            {devices.map((d) => (
              <div key={d.id} className={styles.row}>
                <Smartphone size={14} />
                <span className={styles.strong}>{humanize(d.platform)}</span>
                <span className={styles.mono}>{d.deviceId ?? "—"}</span>
                <span className={styles.muted}>App {d.appVersion ?? "—"}</span>
                {d.active ? <Badge label="Signed in" tone="green" /> : null}
                {!d.isActive ? <Badge label="Push disabled" tone="grey" /> : null}
                <span className={styles.muted} style={{ marginLeft: "auto" }}>Last seen {dateTime(d.lastSeenAt)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}

// ─── Orders ───────────────────────────────────────────────────────────────────

function timelineAt(order: RiderHistoryOrder, statuses: string[], before?: string | null): string | null {
  const limit = before ? Date.parse(before) : Infinity;
  const hits = order.timeline.filter((t) => statuses.includes(t.status) && t.at && Date.parse(t.at) <= limit);
  return hits.length ? hits[hits.length - 1]!.at : null;
}

function OrderSteps({ order }: { order: RiderHistoryOrder }) {
  const cut = order.outcome === "rider_cancelled" ? order.cancelledAt : null;
  const accepted = order.acceptedAt ?? timelineAt(order, ["accepted"], cut);
  const atStore = order.arrivedAtStoreAt ?? timelineAt(order, ["rider_at_store"], cut);
  const picked = order.pickedUpAt ?? timelineAt(order, ["picked_up", "on-the-way"], cut);
  const final =
    order.outcome === "delivered" ? { label: "Delivered", at: order.deliveredAt, state: "done" }
    : order.outcome === "failed" ? { label: "Delivery failed", at: order.failedAt, state: "fail" }
    : order.outcome === "rider_cancelled" ? { label: "Cancelled by rider", at: order.cancelledAt, state: "fail" }
    : order.outcome === "customer_cancelled" ? { label: "Cancelled by customer", at: timelineAt(order, ["cancelled"]), state: "fail" }
    : { label: "Delivered", at: null, state: "todo" };
  const steps = [
    { label: "Order placed", at: order.createdAt, state: "done" },
    { label: "Accepted by rider", at: accepted, state: accepted ? "done" : "todo" },
    { label: "Reached store", at: atStore, state: atStore ? "done" : "todo" },
    { label: "Picked up", at: picked, state: picked ? "done" : "todo" },
    final,
  ];
  return (
    <div className={styles.steps}>
      {steps.map((s) => (
        <div key={s.label} className={styles.step}>
          <span className={styles.dot} data-state={s.state} />
          <div>
            <div className={styles.stepLabel}>{s.label}</div>
            <div className={styles.stepTime}>{s.at ? dateTime(s.at) : "—"}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function OrderDetail({ order }: { order: RiderHistoryOrder }) {
  return (
    <div className={styles.detail}>
      <div>
        <div className={styles.sectionTitle} style={{ marginBottom: 8 }}>Delivery flow</div>
        <OrderSteps order={order} />
      </div>
      <div>
        <div className={styles.sectionTitle} style={{ marginBottom: 8 }}>Payment & payout</div>
        <div className={styles.fields}>
          <Field label="Order value" value={inr(order.total)} />
          <Field label="Items" value={order.itemCount} />
          <Field label="Payment" value={`${order.paymentMode} · ${humanize(order.paymentStatus)}`} />
          {order.codCollected != null ? <Field label="COD collected" value={inr(order.codCollected)} /> : null}
          <Field label="Rider payout" value={order.payout ? inr(order.payout) : "—"} />
          {order.payoutBreakdown ? (
            <Field
              label="Payout split"
              value={`Base ${inr(order.payoutBreakdown.base)} · Distance ${inr(order.payoutBreakdown.distance)} · Incentive ${inr(order.payoutBreakdown.incentive)}`}
            />
          ) : null}
          <Field label="Distance / ETA" value={`${order.distanceKm != null ? `${order.distanceKm} km` : "—"} / ${order.etaMinutes != null ? `${order.etaMinutes} min` : "—"}`} />
          <Field label="SLA deadline" value={dateTime(order.slaDeadline)} />
          {order.bulkBatchId ? <Field label="Bulk batch" value={<span className={styles.mono}>{order.bulkBatchId}</span>} /> : null}
        </div>
      </div>
      <div>
        <div className={styles.sectionTitle} style={{ marginBottom: 8 }}>Proof & feedback</div>
        <div className={styles.fields}>
          <Field label="OTP verified" value={order.otpVerified ? <span className={styles.good}>Yes</span> : "No"} />
          <Field label="Customer rating" value={order.rating ? `${order.rating} ★` : "—"} />
          {order.ratingComment ? <Field label="Comment" value={order.ratingComment} /> : null}
          {order.cancelReason ? <Field label="Cancel reason" value={<span className={styles.bad}>{CANCEL_REASONS[order.cancelReason] ?? humanize(order.cancelReason)}</span>} /> : null}
          {order.cancelNote ? <Field label="Rider note" value={order.cancelNote} /> : null}
        </div>
        {order.podUrl ? (
          <a href={order.podUrl} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 10 }}>
            <img src={order.podUrl} alt="Proof of delivery" className={styles.pod} />
          </a>
        ) : null}
      </div>
      <div>
        <div className={styles.sectionTitle} style={{ marginBottom: 8 }}>Order timeline</div>
        {order.timeline.length === 0 ? <span className={styles.muted}>No events</span> : (
          <div className={styles.list}>
            {order.timeline.map((t, i) => (
              <div key={`${t.status}-${i}`}>
                <div className={styles.strong} style={{ fontSize: 12 }}>{humanize(t.status)} <span className={styles.muted}>· {dateTime(t.at)}{t.actor ? ` · ${t.actor}` : ""}</span></div>
                {t.note ? <div className={styles.sub}>{t.note}</div> : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function OrdersTab({ data }: { data: RiderHistory }) {
  const [filter, setFilter] = useState<RiderOrderOutcome | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const counts = useMemo(() => {
    const c: Partial<Record<RiderOrderOutcome, number>> = {};
    for (const o of data.orders) c[o.outcome] = (c[o.outcome] ?? 0) + 1;
    return c;
  }, [data.orders]);
  const rows = filter === "all" ? data.orders : data.orders.filter((o) => o.outcome === filter);

  return (
    <Card className={styles.section}>
      <div className={styles.sectionHead}>
        <span className={styles.sectionTitle}>Order history · {data.month}</span>
        <div className={styles.chips}>
          <button type="button" className={styles.tabChip} data-active={filter === "all"} onClick={() => setFilter("all")}>
            All <span className={styles.tabCount}>{data.orders.length}</span>
          </button>
          {(Object.keys(OUTCOME) as RiderOrderOutcome[]).filter((k) => counts[k]).map((k) => (
            <button key={k} type="button" className={styles.tabChip} data-active={filter === k} onClick={() => setFilter(k)}>
              {OUTCOME[k].label} <span className={styles.tabCount}>{counts[k]}</span>
            </button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? <EmptyState title="No orders in this period" /> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order</th><th>Placed</th><th>Outcome</th><th>Customer</th><th>Payment</th>
                <th>Distance</th><th>Delivery time</th><th>SLA</th><th>Payout</th><th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <Fragment key={o.id}>
                  <tr className={`${styles.clickRow} ${open === o.id ? styles.expanded : ""}`} onClick={() => setOpen(open === o.id ? null : o.id)}>
                    <td>
                      <div className={styles.mono}>{o.orderNumber}</div>
                      <div className={styles.sub}>{o.deliveryType === "bulk" ? "Bulk" : "Standard"}{o.isPriority ? " · Priority" : ""}</div>
                    </td>
                    <td>{dateTime(o.createdAt)}</td>
                    <td><Badge label={OUTCOME[o.outcome].label} tone={OUTCOME[o.outcome].tone} /></td>
                    <td>
                      <div className={styles.strong}>{o.customerName}</div>
                      <div className={styles.sub}>{o.address}</div>
                    </td>
                    <td>
                      <div>{o.paymentMode}</div>
                      <div className={styles.sub}>{inr(o.total)}</div>
                    </td>
                    <td>{o.distanceKm != null ? `${o.distanceKm} km` : "—"}</td>
                    <td>{o.deliveryMinutes ? hm(o.deliveryMinutes) : "—"}</td>
                    <td>{o.onTime == null ? "—" : <Badge label={o.onTime ? "On time" : "Late"} tone={o.onTime ? "green" : "red"} />}</td>
                    <td className={styles.strong}>{o.payout ? inr(o.payout) : "—"}</td>
                    <td>{o.rating ? `${o.rating} ★` : "—"}</td>
                  </tr>
                  {open === o.id ? (
                    <tr><td colSpan={10} className={styles.detailCell}><OrderDetail order={o} /></td></tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// ─── Bulk batches ─────────────────────────────────────────────────────────────

export function BulkTab({ data }: { data: RiderHistory }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Card className={styles.section}>
      <div className={styles.sectionHead}>
        <span className={styles.sectionTitle}>Bulk (multi-drop) batches · {data.month}</span>
        <span className={styles.muted}>{data.bulkBatches.length} batches</span>
      </div>
      {data.bulkBatches.length === 0 ? <EmptyState title="No bulk batches in this period" /> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>Batch</th><th>Assigned</th><th>Status</th><th>Hub</th><th>Stops</th><th>Distance</th><th>Duration</th><th>COD</th><th>Earnings</th></tr>
            </thead>
            <tbody>
              {data.bulkBatches.map((b) => (
                <Fragment key={b.id}>
                  <tr className={`${styles.clickRow} ${open === b.id ? styles.expanded : ""}`} onClick={() => setOpen(open === b.id ? null : b.id)}>
                    <td className={styles.mono}>{b.batchId}</td>
                    <td>{dateTime(b.assignedAt)}</td>
                    <td><StatusBadge value={b.status} /></td>
                    <td>{b.hubName}</td>
                    <td>
                      <span className={styles.good}>{b.delivered}</span> / {b.stops}
                      {b.failed ? <span className={styles.bad}> · {b.failed} failed</span> : null}
                    </td>
                    <td>{b.distanceKm != null ? `${b.distanceKm} km` : "—"}</td>
                    <td>{b.durationMinutes != null ? hm(b.durationMinutes) : "—"}</td>
                    <td>{b.codCollected ? inr(b.codCollected) : "—"}</td>
                    <td className={styles.strong}>{inr(b.earnings)}</td>
                  </tr>
                  {open === b.id ? (
                    <tr>
                      <td colSpan={9} className={styles.detailCell}>
                        <div style={{ padding: "12px 16px" }}>
                          <div className={styles.muted} style={{ marginBottom: 8 }}>
                            Started {dateTime(b.startedAt)} · Completed {dateTime(b.completedAt)} · {humanize(b.vehicleType)}
                          </div>
                          <table className={styles.table}>
                            <thead><tr><th>#</th><th>Order</th><th>Customer</th><th>Status</th><th>Payment</th><th>Time</th><th>Failure</th></tr></thead>
                            <tbody>
                              {b.stopList.map((s) => (
                                <tr key={s.seq}>
                                  <td>{s.seq}</td>
                                  <td className={styles.mono}>{s.orderNumber}</td>
                                  <td><div className={styles.strong}>{s.customerName}</div><div className={styles.sub}>{s.address}</div></td>
                                  <td><StatusBadge value={s.status} /></td>
                                  <td>{s.paymentMode === "cod" ? `COD${s.codCollected != null ? ` · ${inr(s.codCollected)}` : ""}` : "Prepaid"}</td>
                                  <td>{dateTime(s.deliveredAt ?? s.failedAt)}</td>
                                  <td>{s.failureReason ? CANCEL_REASONS[s.failureReason] ?? humanize(s.failureReason) : "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// ─── Online & shifts ──────────────────────────────────────────────────────────

export function OnlineTab({ data }: { data: RiderHistory }) {
  return (
    <>
      <Card className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.sectionTitle}>Online sessions · {data.month}</span>
          <span className={styles.muted}>{data.sessions.length} sessions · {hm(data.summary.onlineMinutes)} online</span>
        </div>
        {data.sessions.length === 0 ? <EmptyState title="No online sessions in this period" /> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Date</th><th>Mode</th><th>Went online</th><th>Went offline</th><th>Duration</th><th>Breaks</th><th>Orders</th><th>Status</th></tr></thead>
              <tbody>
                {data.sessions.map((s) => (
                  <tr key={`${s.source}-${s.id}`}>
                    <td className={styles.strong}>{dateOnly(s.start)}</td>
                    <td>{s.source === "shift" ? "Booked shift" : "Online toggle"}</td>
                    <td>{timeOnly(s.start)}</td>
                    <td>
                      {s.end ? timeOnly(s.end) : <Badge label="Online now" tone="blue" />}
                      {s.checkoutType === "auto_shift_end" ? <div className={styles.sub}>Auto checkout</div> : null}
                    </td>
                    <td className={styles.strong}>{hm(s.minutes)}</td>
                    <td>{s.breakMinutes ? hm(s.breakMinutes) : "—"}</td>
                    <td>{s.ordersCompleted || "—"}</td>
                    <td><StatusBadge value={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.sectionTitle}>Booked shifts · {data.month}</span>
          <span className={styles.muted}>{data.shifts.length} bookings</span>
        </div>
        {data.shifts.length === 0 ? <EmptyState title="No shift bookings in this period" /> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Date</th><th>Shift</th><th>Window</th><th>Hub</th><th>Status</th><th>Started</th><th>Completed</th></tr></thead>
              <tbody>
                {data.shifts.map((s) => (
                  <tr key={s.id}>
                    <td className={styles.strong}>{dateOnly(s.date)}</td>
                    <td>{s.name}</td>
                    <td>{s.window ?? "—"}</td>
                    <td>{s.hub ?? "—"}</td>
                    <td><StatusBadge value={s.status} /></td>
                    <td>{timeOnly(s.startedAt)}</td>
                    <td>{timeOnly(s.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

// ─── Earnings & payouts ───────────────────────────────────────────────────────

export function EarningsTab({ data }: { data: RiderHistory }) {
  const { payout, summary } = data;
  const credits = payout.transactions.filter((t) => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const debits = payout.transactions.filter((t) => t.type === "debit").reduce((s, t) => s + t.amount, 0);
  return (
    <>
      <Card className={styles.section}>
        <div className={styles.sectionHead}><span className={styles.sectionTitle}>Wallet</span></div>
        <div className={styles.statGrid}>
          <Stat label="Available" value={inr(payout.wallet.available)} tone="good" />
          <Stat label="Pending" value={inr(payout.wallet.pending)} />
          <Stat label="Reserved (withdrawals)" value={inr(payout.wallet.reserved)} />
          <Stat label="Lifetime earnings" value={inr(payout.wallet.totalEarnings)} />
          <Stat label={`Earnings · ${data.month}`} value={inr(summary.earnings)} />
          {summary.adjustments ? (
            <Stat label={`Admin adjustments · ${data.month}`} value={inr(summary.adjustments)} tone={summary.adjustments < 0 ? "bad" : "good"} />
          ) : null}
          <Stat label={`Wallet credits · ${data.month}`} value={inr(credits)} />
          <Stat label={`Wallet debits · ${data.month}`} value={inr(debits)} tone={debits ? "bad" : undefined} />
        </div>
      </Card>

      <div className={styles.grid2}>
        <Card className={styles.section}>
          <div className={styles.sectionHead}><span className={styles.sectionTitle}>Payout methods</span></div>
          <div className={styles.list}>
            {payout.upi ? (
              <div className={styles.row}>
                <span className={styles.strong}>UPI</span>
                <span className={styles.mono}>{payout.upi.id}</span>
                <span className={styles.muted}>{payout.upi.name ?? ""}</span>
                <span style={{ marginLeft: "auto" }}><StatusBadge value={payout.upi.status} /></span>
                {payout.upi.rejectionReason ? <div className={styles.sub} style={{ width: "100%" }}>{payout.upi.rejectionReason}</div> : null}
              </div>
            ) : null}
            {payout.bankAccounts.map((b) => (
              <div key={b.id} className={styles.row}>
                <span className={styles.strong}>{b.bank ?? "Bank"}</span>
                <span className={styles.mono}>{b.account}</span>
                <span className={styles.muted}>{b.ifsc} · {b.holder}</span>
                {b.isPrimary ? <Badge label="Primary" tone="blue" /> : null}
                <span style={{ marginLeft: "auto" }}><StatusBadge value={b.status} /></span>
                {b.rejectionReason ? <div className={styles.sub} style={{ width: "100%" }}>{b.rejectionReason}</div> : null}
              </div>
            ))}
            {!payout.upi && payout.bankAccounts.length === 0 ? <EmptyState title="No payout method added" /> : null}
          </div>
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Withdrawals</span>
            <span className={styles.muted}>Last {payout.withdrawals.length}</span>
          </div>
          {payout.withdrawals.length === 0 ? <EmptyState title="No withdrawal requests" /> : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>Requested</th><th>Amount</th><th>Status</th><th>Approved</th><th>Paid</th></tr></thead>
                <tbody>
                  {payout.withdrawals.map((w) => (
                    <tr key={w.id}>
                      <td>{dateTime(w.createdAt)}</td>
                      <td className={styles.strong}>{inr(w.amount)}</td>
                      <td>
                        <StatusBadge value={w.status} />
                        {w.rejectionReason ? <div className={styles.sub}>{w.rejectionReason}</div> : null}
                      </td>
                      <td>{dateTime(w.approvedAt)}</td>
                      <td>{dateTime(w.paidAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Card className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.sectionTitle}>Wallet transactions · {data.month}</span>
          <span className={styles.muted}>{payout.transactions.length} entries</span>
        </div>
        {payout.transactions.length === 0 ? <EmptyState title="No transactions in this period" /> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Date</th><th>Description</th><th>Reference</th><th>Status</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
              <tbody>
                {payout.transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{dateTime(t.createdAt)}</td>
                    <td>{t.description}</td>
                    <td className={styles.mono}>{t.referenceId ?? "—"}</td>
                    <td><StatusBadge value={t.status} /></td>
                    <td style={{ textAlign: "right" }} className={t.type === "credit" ? styles.good : styles.bad}>
                      {t.type === "credit" ? "+" : "−"}{inr(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

// ─── COD cash ─────────────────────────────────────────────────────────────────

export function CashTab({ data }: { data: RiderHistory }) {
  return (
    <>
      <Card className={styles.section}>
        <div className={styles.statGrid}>
          <Stat label="Cash in hand now" value={inr(data.payout.cashInHand)} tone={data.payout.cashInHand ? "bad" : undefined} />
          <Stat label={`COD collected · ${data.month}`} value={inr(data.summary.codCollected)} />
          <Stat label={`Deposited · ${data.month}`} value={inr(data.summary.cashDeposited)} tone="good" />
        </div>
      </Card>
      <Card className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.sectionTitle}>Cash ledger · {data.month}</span>
          <span className={styles.muted}>{data.cashLedger.length} entries</span>
        </div>
        {data.cashLedger.length === 0 ? <EmptyState title="No cash movements in this period" /> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Date</th><th>Type</th><th>Order / batch</th><th>Method · ref</th><th>Status</th><th>Note</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
              <tbody>
                {data.cashLedger.map((c) => (
                  <tr key={c.id}>
                    <td>{dateTime(c.createdAt)}</td>
                    <td>
                      <div className={styles.strong}>{humanize(c.type)}</div>
                      {c.label ? <div className={styles.sub}>{c.label}</div> : null}
                    </td>
                    <td className={styles.mono}>{c.orderNumber ?? c.batchId ?? "—"}</td>
                    <td>{c.method ? `${c.method.toUpperCase()}${c.ref ? ` · ${c.ref}` : ""}` : "—"}</td>
                    <td><StatusBadge value={c.status} /></td>
                    <td>{c.note || "—"}</td>
                    <td style={{ textAlign: "right" }} className={c.direction === "in" ? styles.bad : styles.good}>
                      {c.direction === "in" ? "+" : "−"}{inr(c.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

// ─── Tracking ─────────────────────────────────────────────────────────────────

export function TrackingTab({ data }: { data: RiderHistory }) {
  const last = data.live.lastLocation;
  const points = data.tracking.length
    ? data.tracking
    : last ? [{ latitude: last.latitude, longitude: last.longitude, recordedAt: last.at }] : [];
  return (
    <Card className={styles.section}>
      <div className={styles.sectionHead}>
        <span className={styles.sectionTitle}>GPS trail · {data.month}</span>
        <span className={styles.muted}>
          {data.tracking.length} pings{last ? ` · last fix ${dateTime(last.at)}` : ""} · trail retained 30 days
        </span>
      </div>
      {points.length === 0 ? <EmptyState title="No location data" description="The rider hasn't shared a location in this period." /> : (
        <>
          <RiderTrailMap points={points} />
          {data.tracking.length ? (
            <div className={styles.tableWrap} style={{ marginTop: 12 }}>
              <table className={styles.table}>
                <thead><tr><th>Time</th><th>Coordinates</th><th>Accuracy</th><th>Speed</th><th>Battery</th><th>On order</th><th /></tr></thead>
                <tbody>
                  {data.tracking.slice(0, 100).map((p, i) => (
                    <tr key={`${p.recordedAt}-${i}`}>
                      <td>{dateTime(p.recordedAt)}</td>
                      <td className={styles.mono}>{p.latitude.toFixed(5)}, {p.longitude.toFixed(5)}</td>
                      <td>{p.accuracy != null ? `±${Math.round(p.accuracy)} m` : "—"}</td>
                      <td>{p.speed != null ? `${Math.round(p.speed * 3.6)} km/h` : "—"}</td>
                      <td>{p.batteryLevel != null ? `${Math.round(p.batteryLevel)}%` : "—"}</td>
                      <td>{p.orderId || p.batchId ? <Badge label={p.batchId ? "Batch" : "Order"} tone="blue" /> : "—"}</td>
                      <td>
                        <a className={styles.link} href={`https://www.google.com/maps?q=${p.latitude},${p.longitude}`} target="_blank" rel="noreferrer">
                          <MapPin size={12} /> Map
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      )}
    </Card>
  );
}

// ─── Onboarding & KYC ─────────────────────────────────────────────────────────

const ONBOARDING_STEPS: Array<{ key: string; label: string }> = [
  { key: "personal", label: "Personal details" },
  { key: "vehicle", label: "Vehicle information" },
  { key: "hub", label: "Hub selection" },
  { key: "documents", label: "Documents uploaded" },
  { key: "training", label: "Training & kit" },
];

export function KycTab({
  data, canEdit, reviewingId, onApprove, onReject,
}: {
  data: RiderHistory;
  canEdit: boolean;
  reviewingId: string | null;
  onApprove: (doc: RiderDocumentRecord) => void;
  onReject: (doc: RiderDocumentRecord) => void;
}) {
  const { onboarding } = data;
  const app = onboarding.application;
  const current = data.documents.filter((d) => !d.superseded);
  const history = data.documents.filter((d) => d.superseded);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <>
      <div className={styles.grid2}>
        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Onboarding application</span>
            {app ? <StatusBadge value={app.status} /> : null}
          </div>
          {!app ? <EmptyState title="No onboarding application on file" /> : (
            <>
              <div className={styles.fields} style={{ marginBottom: 12 }}>
                <Field label="Application" value={<span className={styles.mono}>{app.applicationId}</span>} />
                <Field label="Submitted" value={dateTime(app.submittedAt)} />
                <Field label="Reviewed" value={dateTime(app.reviewedAt)} />
                <Field label="Vehicle check" value={<StatusBadge value={app.vehicleCheckStatus} />} />
                {app.rejectionReason ? <Field label="Rejection reason" value={<span className={styles.bad}>{app.rejectionReason}</span>} /> : null}
                {app.docsRequiredItems.length ? (
                  <Field label="Docs requested" value={`${app.docsRequiredItems.join(", ")}${app.docsRequiredMessage ? ` — ${app.docsRequiredMessage}` : ""}`} />
                ) : null}
              </div>
              <div className={styles.list}>
                {ONBOARDING_STEPS.map((s) => (
                  <div key={s.key} className={styles.row}>
                    {app.steps[s.key] ? <CheckCircle2 size={14} color="var(--brand-ink)" /> : <XCircle size={14} color="var(--mu)" />}
                    <span className={styles.strong}>{s.label}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Face verification</span>
            <StatusBadge value={onboarding.faceVerificationStatus} />
          </div>
          {onboarding.faceImageUrl ? (
            <a href={onboarding.faceImageUrl} target="_blank" rel="noreferrer"><img src={onboarding.faceImageUrl} alt="Face" className={styles.face} /></a>
          ) : <span className={styles.muted}>No face photo captured.</span>}

          <div className={styles.sectionHead} style={{ marginTop: 16 }}>
            <span className={styles.sectionTitle}>Training & kit</span>
            <Badge label={onboarding.trainingCompleted ? "Training complete" : "Training pending"} tone={onboarding.trainingCompleted ? "green" : "amber"} />
          </div>
          <div className={styles.fields}>
            <Field label="Completed on" value={dateTime(onboarding.trainingCompletedAt)} />
            <Field
              label="Video progress"
              value={Object.entries(onboarding.trainingProgress).length
                ? Object.entries(onboarding.trainingProgress).map(([k, v]) => `${k}: ${Math.round(Number(v) || 0)}%`).join(" · ")
                : "—"}
            />
            <Field label="Kit received" value={onboarding.kit ? `${onboarding.kit.items.map(humanize).join(", ") || "—"} (${dateOnly(onboarding.kit.acknowledgedAt)})` : "Not acknowledged"} />
            <Field label="Terms accepted" value={onboarding.acceptedTermsVersion ? `v${onboarding.acceptedTermsVersion}` : "—"} />
            <Field label="Privacy accepted" value={onboarding.acceptedPrivacyVersion ? `v${onboarding.acceptedPrivacyVersion}` : "—"} />
          </div>
        </Card>
      </div>

      <Card className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.sectionTitle}>KYC documents</span>
          <span className={styles.muted}>
            {current.filter((d) => d.status === "approved").length} / {current.length} approved
          </span>
        </div>
        {current.length === 0 ? <EmptyState title="No documents uploaded yet" /> : (
          <div className={styles.list}>
            {current.map((d) => (
              <div key={d._id} className={styles.row}>
                <FileText size={14} />
                <div className={styles.rowGrow}>
                  <div className={styles.strong}>{docLabel(d)}</div>
                  <div className={styles.sub}>
                    {d.documentNumber ? `${d.documentNumber} · ` : ""}Uploaded {dateTime(d.createdAt)}{d.reviewedAt ? ` · Reviewed ${dateTime(d.reviewedAt)}` : ""}
                  </div>
                  {d.rejectionReason ? <div className={styles.sub} style={{ color: "var(--red-tx)" }}>{d.rejectionReason}</div> : null}
                </div>
                <StatusBadge value={d.status} />
                <div className={styles.rowActions}>
                  {d.url ? <a className={styles.link} href={d.url} target="_blank" rel="noreferrer">View ↗</a> : null}
                  {canEdit && d.status !== "approved" ? (
                    <Button size="sm" variant="primary" isLoading={reviewingId === d._id} onClick={() => onApprove(d)}>Approve</Button>
                  ) : null}
                  {canEdit && d.status !== "rejected" ? (
                    <Button size="sm" variant="danger" disabled={reviewingId === d._id} onClick={() => onReject(d)}>Reject</Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
        {history.length ? (
          <div style={{ marginTop: 12 }}>
            <button type="button" className={styles.link} onClick={() => setShowHistory((v) => !v)}>
              {showHistory ? "Hide" : "Show"} {history.length} replaced upload{history.length > 1 ? "s" : ""}
            </button>
            {showHistory ? (
              <div className={styles.list} style={{ marginTop: 8 }}>
                {history.map((d) => (
                  <div key={d._id} className={styles.row} style={{ opacity: 0.75 }}>
                    <FileText size={14} />
                    <span className={styles.strong}>{docLabel(d)}</span>
                    <StatusBadge value={d.status} />
                    <span className={styles.muted}>{dateTime(d.createdAt)}{d.rejectionReason ? ` · ${d.rejectionReason}` : ""}</span>
                    {d.url ? <a className={styles.link} style={{ marginLeft: "auto" }} href={d.url} target="_blank" rel="noreferrer">View ↗</a> : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </Card>
    </>
  );
}

// ─── Support & notifications ──────────────────────────────────────────────────

export function SupportTab({ data }: { data: RiderHistory }) {
  const { tickets, issues } = data.support;
  return (
    <>
      <Card className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.sectionTitle}>Support tickets</span>
          <span className={styles.muted}>{tickets.length} tickets</span>
        </div>
        {tickets.length === 0 ? <EmptyState title="No support tickets raised" /> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Ticket</th><th>Subject</th><th>Category</th><th>Priority</th><th>Order</th><th>Status</th><th>Raised</th><th>Resolved</th></tr></thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td className={styles.mono}>{t.ticketNumber}</td>
                    <td className={styles.strong}>{t.subject}</td>
                    <td>{humanize(t.category)}</td>
                    <td>{humanize(t.priority)}</td>
                    <td className={styles.mono}>{t.orderNumber ?? "—"}</td>
                    <td>
                      <StatusBadge value={t.status} />
                      {t.slaBreached ? <div className={styles.sub} style={{ color: "var(--red-tx)" }}>SLA breached</div> : null}
                    </td>
                    <td>{dateTime(t.createdAt)}</td>
                    <td>{dateTime(t.resolvedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className={styles.grid2}>
        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Reported issues</span>
            <span className={styles.muted}>{issues.length}</span>
          </div>
          {issues.length === 0 ? <EmptyState title="No issues reported" /> : (
            <div className={styles.list}>
              {issues.map((i) => (
                <div key={i.id} className={styles.row}>
                  <div className={styles.rowGrow}>
                    <div className={styles.strong}>{humanize(i.type)} · {i.reason}</div>
                    {i.description ? <div className={styles.sub}>{i.description}</div> : null}
                    <div className={styles.sub}>{dateTime(i.createdAt)}{i.ticketId ? ` · Ticket ${i.ticketId}` : ""}</div>
                  </div>
                  <StatusBadge value={i.status} />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>Notifications sent</span>
            <span className={styles.muted}>Last {data.notifications.length}</span>
          </div>
          {data.notifications.length === 0 ? <EmptyState title="No notifications sent" /> : (
            <div className={styles.list}>
              {data.notifications.map((n) => (
                <div key={n.id} className={styles.row}>
                  <div className={styles.rowGrow}>
                    <div className={styles.strong}>{n.title}</div>
                    <div className={styles.sub}>{n.body}</div>
                    <div className={styles.sub}>{humanize(n.type)} · {dateTime(n.createdAt)}</div>
                  </div>
                  <Badge label={n.read ? "Read" : "Unread"} tone={n.read ? "grey" : "amber"} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

// ─── Activity log ─────────────────────────────────────────────────────────────

const ACTION_LABELS: Record<string, string> = {
  ADMIN_NOTE: "Ops note",
  ORDER_CANCELLED: "Cancelled an order",
  STATUS_ACTIVE: "Account reactivated",
  STATUS_SUSPENDED: "Account suspended",
  STATUS_BLOCKED: "Account blocked",
  STATUS_INACTIVE: "Account deactivated",
  DOCUMENT_APPROVED: "Document approved",
  DOCUMENT_REJECTED: "Document rejected",
};

const HIDDEN_DETAIL_KEYS = new Set(["adminId", "adminName", "location"]);

function detailValue(v: unknown): string {
  if (v == null || v === "") return "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

export function ActivityTab({
  data, canEdit, onAddNote, notePending,
}: {
  data: RiderHistory;
  canEdit: boolean;
  onAddNote: (note: string) => Promise<unknown>;
  notePending: boolean;
}) {
  const [note, setNote] = useState("");
  return (
    <Card className={styles.section}>
      <div className={styles.sectionHead}>
        <span className={styles.sectionTitle}>Activity & audit log · {data.month}</span>
        <span className={styles.muted}>{data.activity.length} events</span>
      </div>
      {canEdit ? (
        <div className={styles.noteBox}>
          <textarea
            className={styles.textarea}
            placeholder="Add an internal note about this rider (visible to ops only)…"
            value={note}
            maxLength={1000}
            onChange={(e) => setNote(e.target.value)}
          />
          <Button
            variant="primary"
            isLoading={notePending}
            disabled={!note.trim()}
            onClick={() => { void onAddNote(note.trim()).then(() => setNote("")); }}
          >
            Add note
          </Button>
        </div>
      ) : null}
      {data.activity.length === 0 ? <EmptyState title="No activity recorded this month" /> : (
        <div className={styles.list}>
          {data.activity.map((a) => {
            const details = Object.entries(a.details).filter(([k]) => !HIDDEN_DETAIL_KEYS.has(k));
            return (
              <div key={a.id} className={styles.row} style={{ alignItems: "flex-start" }}>
                <div className={styles.rowGrow}>
                  <div className={styles.strong}>
                    {ACTION_LABELS[a.action] ?? humanize(a.action)}
                    {a.entityType === "admin" ? <span className={styles.muted}> · by admin{typeof a.details.adminName === "string" ? ` (${a.details.adminName})` : ""}</span> : null}
                  </div>
                  {a.action === "ADMIN_NOTE" && typeof a.details.note === "string" ? (
                    <div style={{ marginTop: 3, fontSize: 12.5 }}>{a.details.note}</div>
                  ) : details.length ? (
                    <div className={styles.logDetails}>
                      {details.map(([k, v]) => <span key={k}>{humanize(k)}: <b>{k === "reason" ? CANCEL_REASONS[String(v)] ?? detailValue(v) : detailValue(v)}</b></span>)}
                    </div>
                  ) : null}
                </div>
                <span className={styles.muted}>{dateTime(a.createdAt)}</span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
