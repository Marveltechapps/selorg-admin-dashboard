import { useState, useMemo, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useDarkStoreOrders,
  useDarkStoreOrderKpis,
  useDarkStoreOrderDetail,
  useDarkStorePickers,
  useAssignPicker,
  useAutoAssignPicker,
  useDarkStoreAssignmentLogs,
} from "@/modules/darkstore/hooks/useDarkStoreOrders";
import type { DarkStoreOrder } from "@/modules/darkstore/hooks/useDarkStoreOrders";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { useOrderAction } from "@/modules/orders/hooks/useOrders";
import { OrderActionDialog } from "@/modules/orders/components/OrderActionDialog";
import type { KpiStat } from "@/types/common";
import type { Tone } from "@/types/common";
import styles from "./DarkStoreOrdersPage.module.css";

const STATUS_TABS = [
  "All",
  "pending",
  "received",
  "picking",
  "bag_scanned",
  "photo_verified",
  "rack_assigned",
  "handed_off",
  "completed",
] as const;
type StatusTab = (typeof STATUS_TABS)[number];

function statusTone(s: string): Tone {
  if (s === "completed" || s === "handed_off") return "green";
  if (s === "rack_assigned" || s === "photo_verified") return "blue";
  if (s === "picking" || s === "bag_scanned") return "amber";
  if (s === "received") return "grey";
  return "grey";
}

function statusLabel(s: string): string {
  const map: Record<string, string> = {
    pending: "Pending",
    received: "Received",
    picking: "Picking",
    bag_scanned: "Bag scanned",
    photo_verified: "Photo verified",
    rack_assigned: "Racked",
    handed_off: "Handed off",
    completed: "Completed",
  };
  return map[s] ?? s;
}

function formatCurrency(v: number): string {
  return `₹${v.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatPayment(status?: string | null): string {
  const map: Record<string, string> = {
    paid: "Paid",
    cod_pending: "Cash on delivery",
    pending: "Payment pending",
    failed: "Payment failed",
  };
  const value = (status || "").trim();
  if (!value || value === "—") return "";
  return map[value] || value;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

const STATUS_COLOR_MAP: Record<string, string> = {
  completed: "#16a34a",
  handed_off: "#16a34a",
  rack_assigned: "#2563eb",
  photo_verified: "#2563eb",
  picking: "#d97706",
  bag_scanned: "#d97706",
  received: "#6b7280",
  pending: "#6b7280",
};

function riderStageLabel(stage?: string | null): string {
  const map: Record<string, string> = {
    offered: "Offer sent",
    accepted: "Accepted",
    at_store: "At store",
    picked_up: "Picked up",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  if (!stage) return "Assigned";
  return map[stage] ?? stage.replace(/_/g, " ");
}

function getInitial(name?: string | null) {
  return name?.trim()[0]?.toUpperCase() ?? "?";
}

const TIMELINE_STEPS = [
  { key: "createdAt", label: "Created" },
  { key: "assignedAt", label: "Assigned" },
  { key: "startedAt", label: "Started" },
  { key: "completedAt", label: "Completed" },
] as const;

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div className={styles.sectionTitle}>{children}</div>;
}

function PickerDropdown({ pickers, onSelect }: { pickers: import("@/modules/darkstore/hooks/useDarkStoreOrders").PickerOption[]; onSelect: (id: string) => void }) {
  return (
    <div className={styles.pickerDropdown}>
      {pickers.length === 0 && (
        <div className={styles.pickerDropdownEmpty}>No other picker is checked in and available right now</div>
      )}
      {pickers.map((p) => (
        <button key={p._id} className={styles.pickerOption} onClick={() => onSelect(p._id)}>
          <div className={styles.pickerOptionAvatar}>{getInitial(p.name)}</div>
          <div className={styles.pickerOptionInfo}>
            <span className={styles.pickerOptionName}>{p.name}</span>
            <span className={styles.pickerOptionMeta}>{p.mobile} · {p.activeOrders} active</span>
          </div>
          {p.activeOrders === 0 && <span className={styles.pickerOptionFree}>Free</span>}
        </button>
      ))}
    </div>
  );
}

function InfoCell({ label, value, mono }: { label: string; value?: string | number | null; mono?: boolean }) {
  if (value == null || value === "" || value === "—") return null;
  return (
    <div className={styles.infoCell}>
      <span className={styles.infoCellLabel}>{label}</span>
      <span className={mono ? styles.infoCellValueMono : styles.infoCellValue}>{value}</span>
    </div>
  );
}

function OrderDetailModal({
  order,
  storeId,
  onClose,
}: {
  order: DarkStoreOrder;
  storeId: string;
  onClose: () => void;
}) {
  const [assignOpen, setAssignOpen] = useState(false);
  const [reassignMode, setReassignMode] = useState(false);
  const accentColor = STATUS_COLOR_MAP[order.status] ?? "#6b7280";
  const orderId = order.orderId || order.orderNumber;

  const { data: detail, isLoading } = useDarkStoreOrderDetail(storeId, orderId ?? null);
  const { data: pickerOptions = [] } = useDarkStorePickers(storeId, orderId ?? null);
  const { data: assignLogs = [] } = useDarkStoreAssignmentLogs(storeId, orderId ?? null);
  const assignMut = useAssignPicker(storeId, orderId ?? "");
  const autoMut = useAutoAssignPicker(storeId, orderId ?? "");

  const picker = detail?.picker;
  const rider = detail?.rider;
  const items = detail?.items ?? [];
  const bag = detail?.bag;
  const customerOrder = detail?.customerOrder;
  const hhdOrder = detail?.order;

  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const qc = useQueryClient();
  const riderAction = useOrderAction();
  const [riderDialogOpen, setRiderDialogOpen] = useState(false);
  const canAssign = can("ds-orders", "assign") || can("orders", "assign");
  const isUnassigned = !isLoading && !picker;
  const orderClosed =
    ["completed", "handed_off"].includes(order.status) ||
    ["on-the-way", "arrived", "delivered", "cancelled"].includes(customerOrder?.status ?? "");
  const canAssignRider = canAssign && !isLoading && !!customerOrder && !orderClosed && rider?.riderStage !== "picked_up";
  const canReassign = canAssign && !isLoading && !!picker && !orderClosed;
  // Only use order.picker_name as fallback if it's a real name (not the "—" placeholder)
  const pickerName = picker?.name || (order.picker_name !== "—" ? order.picker_name : null);
  const pickerPhone = picker?.mobile || (order.picker_mobile !== "—" ? order.picker_mobile : null);

  const assignmentBusy = assignMut.isPending || autoMut.isPending;

  const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

  function handleAssign(pickerId: string) {
    const name = pickerOptions.find((p) => p._id === pickerId)?.name ?? "Picker";
    assignMut.mutate(pickerId, {
      onSuccess: () => {
        pushToast(`${name} assigned to ${orderId}`, "success");
        setAssignOpen(false);
        setReassignMode(false);
      },
      onError: (err) => pushToast(`Couldn't assign a picker: ${errorText(err)}`, "error"),
    });
  }
  function handleAutoAssign() {
    autoMut.mutate(undefined, {
      onSuccess: (res) => {
        const name = (res as { pickerName?: string } | undefined)?.pickerName ?? "On-shift picker";
        pushToast(`${name} assigned to ${orderId}`, "success");
        setAssignOpen(false);
        setReassignMode(false);
      },
      onError: (err) => pushToast(`Couldn't auto-assign: ${errorText(err)}`, "error"),
    });
  }
  function handleAssignRider(values: Record<string, string>) {
    if (!customerOrder) return;
    riderAction.mutate(
      { orderId: customerOrder.orderNumber, action: "Reassign rider", values },
      {
        onSuccess: () => {
          pushToast(`Rider assigned to ${customerOrder.orderNumber}`, "success");
          setRiderDialogOpen(false);
          qc.invalidateQueries({ queryKey: ["ds-orders", storeId] });
          qc.invalidateQueries({ queryKey: ["ds-order-detail", storeId, orderId] });
        },
        onError: (err) => pushToast(`Couldn't assign a rider: ${errorText(err)}`, "error"),
      },
    );
  }

  const addr = customerOrder?.deliveryAddress;
  const deliveryLine = addr
    ? [addr.line1, addr.line2, addr.city, addr.pincode].filter(Boolean).join(", ")
    : null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

        {/* Colored accent bar */}
        <div className={styles.modalAccentBar} style={{ background: accentColor }} />

        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.modalHeaderLeft}>
            <div className={styles.modalOrderId}>{order.orderNumber || order.orderId || order._id}</div>
            <div className={styles.modalHubKey}>
              <span className={styles.hubDot} />
              {order.hubKey ?? "Dark Store"}
            </div>
          </div>
          <div className={styles.modalHeaderRight}>
            <div
              className={styles.modalStatusBadge}
              style={{ color: accentColor, borderColor: accentColor, background: `${accentColor}18` }}
            >
              {statusLabel(order.status)}
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
        </div>

        <div className={styles.modalBody}>
          {isLoading ? (
            <div className={styles.loadingState}>Loading details…</div>
          ) : (
            <>
              {/* ── Order Metrics ── */}
              <div className={styles.infoCard}>
                <SectionTitle>Order Details</SectionTitle>
                <div className={styles.infoCardGrid}>
                  <InfoCell label="Customer" value={customerOrder?.customer_name || order.customer_name} />
                  <InfoCell label="Phone" value={customerOrder?.customer_phone || order.customer_phone} />
                  <InfoCell label="Order total" value={customerOrder?.totalBill || order.totalBill ? formatCurrency(customerOrder?.totalBill || order.totalBill) : null} />
                  <InfoCell label="Item total" value={customerOrder?.itemTotal || order.itemTotal ? formatCurrency(customerOrder?.itemTotal || order.itemTotal) : null} />
                  <InfoCell label="Payment" value={formatPayment(customerOrder?.paymentMethod?.displayLabel || order.paymentStatus)} />
                  <InfoCell label="Customer status" value={customerOrder?.status} />
                  <InfoCell label="Zone" value={order.zone} />
                  <InfoCell label="Items" value={items.length || customerOrder?.items?.length || order.itemCount} />
                  <InfoCell label="Priority" value={order.priority} />
                  <InfoCell label="Bag ID" value={bag?.bagId || order.bagId} mono />
                  <InfoCell label="Bag Size" value={bag?.sizeLabel || bag?.size || hhdOrder?.recommendedBagSize} />
                  <InfoCell label="Rack" value={order.rackLocation || hhdOrder?.targetRackCode} mono />
                  <InfoCell label="SLA Due" value={hhdOrder?.slaDueAt ? formatDate(String(hhdOrder.slaDueAt)) : null} />
                  <InfoCell
                    label="Pick Time"
                    value={hhdOrder?.pickTimeSeconds ? `${Math.round(hhdOrder.pickTimeSeconds / 60)} min` : null}
                  />
                </div>
              </div>

              {/* ── Picker / HHD Device ── */}
              <div className={styles.card}>
                <div className={styles.cardTitleRow}>
                  <SectionTitle>Picker & Device</SectionTitle>
                  {canReassign && !reassignMode && (
                    <button className={styles.reassignBtn} onClick={() => setReassignMode(true)}>
                      Reassign
                    </button>
                  )}
                  {reassignMode && (
                    <button className={styles.cancelBtn} onClick={() => { setReassignMode(false); setAssignOpen(false); }}>
                      Cancel
                    </button>
                  )}
                </div>

                {reassignMode ? (
                  /* ── Reassign panel ── */
                  <div className={styles.reassignPanel}>
                    <div className={styles.reassignCurrent}>
                      <span className={styles.reassignFromLabel}>Current:</span>
                      <span className={styles.reassignFromName}>{pickerName}</span>
                    </div>
                    <div className={styles.assignActions}>
                      <button className={styles.autoAssignBtn} disabled={assignmentBusy} onClick={handleAutoAssign}>
                        {autoMut.isPending ? "Reassigning…" : "⚡ Auto Reassign"}
                      </button>
                      <div className={styles.manualAssignWrap}>
                        <button className={styles.manualAssignBtn} disabled={assignmentBusy} onClick={() => setAssignOpen((o) => !o)}>
                          Select Picker {assignOpen ? "▲" : "▼"}
                        </button>
                        {assignOpen && <PickerDropdown pickers={pickerOptions} onSelect={handleAssign} />}
                      </div>
                    </div>
                  </div>
                ) : !isUnassigned ? (
                  /* ── Assigned picker details ── */
                  <>
                    <div className={styles.pickerCard}>
                      <div className={styles.pickerAvatar} style={{ background: `${accentColor}20`, color: accentColor }}>
                        {getInitial(pickerName)}
                      </div>
                      <div className={styles.pickerInfo}>
                        <div className={styles.pickerName}>{pickerName}</div>
                        {pickerPhone && <div className={styles.pickerPhone}>{pickerPhone}</div>}
                        {picker?.role && <div className={styles.pickerRole}>{picker.role}</div>}
                      </div>
                    </div>
                    <div className={styles.infoCardGrid} style={{ marginTop: 10 }}>
                      <InfoCell label="Device ID" value={picker?.deviceId} mono />
                      <InfoCell label="Shift" value={picker?.shift ? `${picker.shift.startTime} – ${picker.shift.endTime}` : null} />
                      <InfoCell label="Daily Target" value={picker?.shift?.dailyTarget ? `${picker.shift.dailyTarget} orders` : null} />
                      <InfoCell label="Last Login" value={picker?.lastLogin ? formatDate(picker.lastLogin) : null} />
                    </div>
                  </>
                ) : (
                  /* ── No picker — first assignment ── */
                  <div className={styles.noPickerState}>
                    <div className={styles.noPickerIcon}>👤</div>
                    <div className={styles.noPickerText}>No picker assigned yet</div>
                    {isUnassigned && canAssign && !orderClosed && (
                      <div className={styles.assignActions}>
                        <button className={styles.autoAssignBtn} disabled={assignmentBusy} onClick={handleAutoAssign}>
                          {autoMut.isPending ? "Assigning…" : "⚡ Auto Assign"}
                        </button>
                        <div className={styles.manualAssignWrap}>
                          <button className={styles.manualAssignBtn} disabled={assignmentBusy} onClick={() => setAssignOpen((o) => !o)}>
                            Assign Picker {assignOpen ? "▲" : "▼"}
                          </button>
                          {assignOpen && <PickerDropdown pickers={pickerOptions} onSelect={handleAssign} />}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── Assignment Audit Log ── */}
              {assignLogs.length > 0 && (
                <div className={styles.card}>
                  <SectionTitle>Assignment Log ({assignLogs.length})</SectionTitle>
                  <div className={styles.auditList}>
                    {assignLogs.map((log) => (
                      <div key={log._id} className={styles.auditRow}>
                        <div className={styles.auditDot} data-action={log.action} />
                        <div className={styles.auditContent}>
                          <div className={styles.auditTitle}>
                            {log.action === "assigned" && `Assigned to ${log.toPickerName}`}
                            {log.action === "auto_assigned" && `Auto-assigned to ${log.toPickerName}`}
                            {log.action === "reassigned" && `Reassigned: ${log.fromPickerName} → ${log.toPickerName}`}
                            {log.action === "auto_reassigned" && `Auto-reassigned: ${log.fromPickerName} → ${log.toPickerName}`}
                            {log.action === "unassigned" && `Unassigned from ${log.fromPickerName}`}
                          </div>
                          {log.note && <div className={styles.auditNote}>{log.note}</div>}
                          <div className={styles.auditTime}>{formatDate(log.createdAt)}</div>
                        </div>
                        <div className={styles.auditActionChip} data-action={log.action}>
                          {log.action.replace("_", " ")}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Rider / Dispatch ── always shown so ops can see who (if anyone) is coming ── */}
              <div className={styles.card}>
                <div className={styles.cardTitleRow}>
                  <SectionTitle>Rider / Dispatch</SectionTitle>
                  {canAssignRider && (
                    <button className={styles.reassignBtn} onClick={() => setRiderDialogOpen(true)}>
                      {rider ? "Reassign rider" : "Assign rider"}
                    </button>
                  )}
                </div>
                {rider ? (
                  <>
                    <div className={styles.customerRow}>
                      <div
                        className={styles.pickerAvatar}
                        style={{ background: "#eef2ff", color: "#4338ca", width: 36, height: 36, fontSize: 14 }}
                      >
                        {getInitial(rider.name)}
                      </div>
                      <div className={styles.pickerInfo}>
                        <div className={styles.pickerName}>{rider.name}</div>
                        {rider.phone && <div className={styles.pickerPhone}>{rider.phone}</div>}
                        <div className={styles.pickerRole}>
                          {riderStageLabel(rider.riderStage)}
                          {rider.isOnline != null ? ` · ${rider.isOnline ? "Online" : "Offline"}` : ""}
                        </div>
                      </div>
                    </div>
                    <div className={styles.infoCardGrid} style={{ marginTop: 10 }}>
                      <InfoCell
                        label="Vehicle"
                        value={[rider.vehicleType, rider.vehicleNumber].filter(Boolean).join(" · ") || null}
                      />
                      <InfoCell label="Accepted" value={rider.acceptedAt ? formatDate(rider.acceptedAt) : null} />
                      <InfoCell label="At store" value={rider.arrivedAtStoreAt ? formatDate(rider.arrivedAtStoreAt) : null} />
                      <InfoCell label="Picked up" value={rider.pickedUpAt ? formatDate(rider.pickedUpAt) : null} />
                      <InfoCell label="Delivered" value={rider.deliveredAt ? formatDate(rider.deliveredAt) : null} />
                      <InfoCell label="ETA" value={rider.etaMinutes ? `${rider.etaMinutes} min` : null} />
                      <InfoCell label="Distance" value={rider.distanceKm ? `${rider.distanceKm.toFixed(1)} km` : null} />
                      <InfoCell label="Payout" value={rider.riderPayout ? formatCurrency(rider.riderPayout) : null} />
                      <InfoCell label="Bag code" value={rider.bagCode} mono />
                      <InfoCell label="Dispatch bay" value={rider.dispatchBay} />
                      <InfoCell label="Rider ID" value={rider._id} mono />
                    </div>
                  </>
                ) : (
                  <div className={styles.noLinkRow}>
                    <div className={styles.noLinkAvatar}>🛵</div>
                    <div className={styles.noLinkText}>
                      <div className={styles.noLinkTitle}>
                        {customerOrder?.riderStage === "offered"
                          ? "Offered to riders — nobody has accepted yet"
                          : "No rider accepted yet"}
                      </div>
                      <div className={styles.noLinkSub}>
                        {order.riderName || hhdOrder?.targetRiderName
                          ? `Device note: ${order.riderName || hhdOrder?.targetRiderName}`
                          : "The delivery boy appears here as soon as one accepts the order"}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── Customer & Delivery ── always shown */}
              <div className={styles.card}>
                <SectionTitle>Customer & Delivery</SectionTitle>
                {customerOrder ? (
                  <>
                    <div className={styles.customerRow}>
                      <div
                        className={styles.pickerAvatar}
                        style={{ background: "#f3f4f6", color: "#374151", width: 36, height: 36, fontSize: 14 }}
                      >
                        {getInitial(customerOrder.customer_name)}
                      </div>
                      <div className={styles.pickerInfo}>
                        <div className={styles.pickerName}>{customerOrder.customer_name || "—"}</div>
                        {customerOrder.customer_phone && (
                          <div className={styles.pickerPhone}>{customerOrder.customer_phone}</div>
                        )}
                      </div>
                    </div>
                    {deliveryLine && (
                      <div className={styles.addressBox}>
                        <span className={styles.infoCellLabel}>Delivery Address</span>
                        <span className={styles.addressText}>{deliveryLine}</span>
                        {addr?.landmark && <span className={styles.addressLandmark}>Near: {addr.landmark}</span>}
                      </div>
                    )}
                    <div className={styles.infoCardGrid} style={{ marginTop: 10 }}>
                      <InfoCell label="Order Total" value={customerOrder.totalBill ? `₹${customerOrder.totalBill}` : null} />
                      <InfoCell label="Payment" value={customerOrder.paymentMethod?.displayLabel} />
                      <InfoCell label="Order #" value={customerOrder.orderNumber} mono />
                    </div>
                  </>
                ) : (
                  <div className={styles.noLinkRow}>
                    <div className={styles.noLinkAvatar}>?</div>
                    <div className={styles.noLinkText}>
                      <div className={styles.noLinkTitle}>No customer order linked</div>
                      <div className={styles.noLinkSub}>This pick ticket was created independently of a customer order</div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── Items ── pick lines when the handheld has them, otherwise the customer order lines */}
              {(items.length > 0 || (customerOrder?.items?.length ?? 0) > 0) && (
                <div className={`${styles.card} ${styles.itemsCard}`}>
                  <SectionTitle>Items ({items.length || customerOrder?.items?.length || 0})</SectionTitle>
                  <div className={styles.itemsList}>
                    {items.length > 0
                      ? items.map((item) => (
                          <div key={item._id} className={styles.itemRow}>
                            <div className={styles.itemLeft}>
                              <div className={styles.itemName}>{item.name}</div>
                              <div className={styles.itemMeta}>
                                {item.itemCode}
                                {item.category ? ` · ${item.category}` : ""}
                                {item.location ? ` · Bin ${item.location}` : ""}
                              </div>
                            </div>
                            <div className={styles.itemRight}>
                              <div className={styles.itemQty}>
                                {item.scannedQuantity}/{item.quantity}
                              </div>
                              <Badge
                                label={item.status === "picked" ? "Picked" : item.status === "short" ? "Short" : item.status}
                                tone={item.status === "picked" ? "green" : item.status === "short" ? "amber" : "grey"}
                              />
                            </div>
                          </div>
                        ))
                      : (customerOrder?.items ?? []).map((item, index) => (
                          <div key={`${item.productName}-${index}`} className={styles.itemRow}>
                            <div className={styles.itemLeft}>
                              <div className={styles.itemName}>{item.productName || "Item"}</div>
                              <div className={styles.itemMeta}>{item.variantSize || "Customer order"}</div>
                            </div>
                            <div className={styles.itemRight}>
                              <div className={styles.itemQty}>×{item.quantity ?? 0}</div>
                              <span className={styles.itemMeta}>{item.price != null ? formatCurrency(item.price) : ""}</span>
                            </div>
                          </div>
                        ))}
                  </div>
                </div>
              )}

              {/* ── Timeline ── */}
              <div className={styles.timelineCard}>
                <SectionTitle>Timeline</SectionTitle>
                <div className={styles.timelineSteps}>
                  {TIMELINE_STEPS.map((step, idx) => {
                    const val = (hhdOrder ?? order)[step.key as keyof DarkStoreOrder] as string | undefined;
                    const filled = !!val;
                    const isLast = idx === TIMELINE_STEPS.length - 1;
                    return (
                      <div key={step.key} className={styles.timelineStep}>
                        <div className={styles.timelineLeft}>
                          <div
                            className={styles.timelineDot}
                            style={filled ? { background: accentColor, borderColor: accentColor } : {}}
                          />
                          {!isLast && (
                            <div
                              className={styles.timelineLine}
                              style={filled ? { background: accentColor } : {}}
                            />
                          )}
                        </div>
                        <div className={styles.timelineContent}>
                          <div className={styles.timelineLabel} style={filled ? { color: "var(--tx)" } : {}}>
                            {step.label}
                          </div>
                          <div className={styles.timelineTime}>{val ? formatDate(val) : "—"}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
        {/* Inside .modal so portal clicks don't bubble to the overlay's close handler. */}
        <OrderActionDialog
          action={riderDialogOpen ? "Reassign rider" : null}
          title={`${rider ? "Reassign" : "Assign"} rider · ${customerOrder?.orderNumber ?? orderId}`}
          onClose={() => setRiderDialogOpen(false)}
          onSubmit={handleAssignRider}
          orderId={customerOrder?.orderNumber}
          isSubmitting={riderAction.isPending}
        />
      </div>
    </div>
  );
}

export function DarkStoreOrdersPage() {
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<StatusTab>("All");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<DarkStoreOrder | null>(null);

  const handleCloseModal = useCallback(() => setSelectedOrder(null), []);

  const { data: stores = [], isLoading: storesLoading } = useStoreRecords();

  // Auto-select first store once the list loads
  useEffect(() => {
    if (!selectedStoreId && stores.length > 0) {
      setSelectedStoreId(stores[0]!._id);
    }
  }, [stores, selectedStoreId]);

  const activeStatus = activeTab === "All" ? undefined : activeTab;
  const { data: ordersRes, isLoading: ordersLoading, isError: ordersError } = useDarkStoreOrders(
    selectedStoreId || null,
    { status: activeStatus, page, limit: 50 },
  );
  const { data: kpis } = useDarkStoreOrderKpis(selectedStoreId || null);

  const orders = ordersRes?.data ?? [];
  const meta = ordersRes?.meta;

  const kpiStats = useMemo((): KpiStat[] => {
    const loaded = Boolean(kpis);
    const show = (n: number) => (loaded ? String(n) : "—");
    const b = kpis?.byStatus ?? {};
    const total = kpis?.totalOrders ?? 0;
    const pending = (b["pending"] ?? 0) + (b["received"] ?? 0);
    const picking = (b["picking"] ?? 0) + (b["bag_scanned"] ?? 0);
    const racked = (b["photo_verified"] ?? 0) + (b["rack_assigned"] ?? 0);
    const done = (b["handed_off"] ?? 0) + (b["completed"] ?? 0);
    return [
      { label: "Total orders", value: show(total) },
      { label: "Pending / received", value: show(pending), color: "var(--mu)" },
      { label: "Picking / packing", value: show(picking), color: "var(--amber-tx)" },
      { label: "Racked / awaiting rider", value: show(racked), color: "var(--brand-ink)" },
      { label: "Handed off / done", value: show(done), color: "var(--green-tx)" },
      { label: "Order value", value: loaded ? formatCurrency(kpis?.totalRevenue ?? 0) : "—" },
    ];
  }, [kpis]);

  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 1;

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <select
          className={styles.storeSelect}
          value={selectedStoreId}
          onChange={(e) => { setSelectedStoreId(e.target.value); setPage(1); }}
        >
          <option value="">— Select a store —</option>
          {storesLoading && <option disabled>Loading stores…</option>}
          {stores.map((s) => (
            <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
          ))}
        </select>

        {meta && (
          <span className={styles.totalCount}>{meta.total.toLocaleString()} orders</span>
        )}
      </div>

      {selectedStoreId && <KpiStrip kpis={kpiStats} />}

      <div className={styles.tabs}>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`}
            onClick={() => { setActiveTab(tab); setPage(1); }}
          >
            {tab === "All" ? "All orders" : statusLabel(tab)}
            {kpis && tab !== "All" && kpis.byStatus[tab] != null && (
              <span className={styles.tabCount}>{kpis.byStatus[tab]}</span>
            )}
          </button>
        ))}
      </div>

      {!selectedStoreId && (
        <EmptyState
          title="Select a store"
          description="Choose a dark store above to view its orders."
        />
      )}

      {selectedStoreId && ordersLoading && (
        <div className={styles.skeletonGrid}>
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      )}

      {selectedStoreId && ordersError && (
        <ErrorState message="Failed to load orders" />
      )}

      {selectedStoreId && !ordersLoading && !ordersError && orders.length === 0 && (
        <EmptyState title="No orders" description="No orders found for the selected filters." />
      )}

      {selectedStoreId && !ordersLoading && orders.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Picker</th>
                  <th>Rider</th>
                  <th>Zone</th>
                  <th>Items</th>
                  <th>Bag</th>
                  <th>Rack</th>
                  <th>Created</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} className={`${styles.row} ${styles.rowClickable}`} onClick={() => setSelectedOrder(o)}>
                    <td className={styles.orderNum}>{o.orderNumber || o.orderId || o._id.slice(-8)}</td>
                    <td>
                      <div className={styles.customer}>
                        <span>{o.customer_name || "—"}</span>
                        {o.customer_phone ? <span className={styles.phone}>{o.customer_phone}</span> : null}
                      </div>
                    </td>
                    <td>
                      <div className={styles.customer}>
                        <span>{o.totalBill ? formatCurrency(o.totalBill) : "—"}</span>
                        {formatPayment(o.paymentStatus) ? <span className={styles.phone}>{formatPayment(o.paymentStatus)}</span> : null}
                      </div>
                    </td>
                    <td>
                      <div className={styles.customer}>
                        <span>{o.picker_name && o.picker_name !== "—" ? o.picker_name : "Not assigned"}</span>
                        {o.picker_mobile && <span className={styles.phone}>{o.picker_mobile}</span>}
                      </div>
                    </td>
                    <td>
                      <div className={styles.customer}>
                        <span>{o.riderName || "—"}</span>
                        {o.riderStage && <span className={styles.phone}>{riderStageLabel(o.riderStage)}</span>}
                      </div>
                    </td>
                    <td className={styles.payMethod}>{(o as unknown as { zone?: string }).zone ?? "—"}</td>
                    <td className={styles.bill}>{(o as unknown as { itemCount?: number }).itemCount ?? "—"}</td>
                    <td className={styles.payMethod}>{(o as unknown as { bagId?: string }).bagId ?? "—"}</td>
                    <td className={styles.payMethod}>{(o as unknown as { rackLocation?: string }).rackLocation ?? "—"}</td>
                    <td className={styles.time}>{formatDate(o.createdAt)}</td>
                    <td>
                      <Badge label={statusLabel(o.status)} tone={statusTone(o.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                className={styles.pageBtn}
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Prev
              </button>
              <span className={styles.pageInfo}>Page {page} / {totalPages}</span>
              <button
                className={styles.pageBtn}
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} storeId={selectedStoreId} onClose={handleCloseModal} />
      )}
    </div>
  );
}
