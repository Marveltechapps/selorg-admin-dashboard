import type { Badge } from "@/types/common";

/**
 * A stuck-order / operational exception on the triage board (`exceptions`). Reshaped from
 * SYSTEM_CONFIGS.exceptions' "All open" + "Resolved" rows into one canonical, taggable list —
 * `category` drives which tab chip a case shows under (workspace/data/system.ts:6-50).
 */
export interface ExceptionCase {
  id: string;
  order: string;
  store: string;
  type: string;
  raisedAt: string;
  owner: string;
  age: string;
  status: Badge;
  category: "Order stuck" | "Payment" | "Picking / packing" | "Delivery" | "Resolved";
  ownerId?: string | null;
  escalated?: boolean;
  acknowledgedBy?: string | null;
  acknowledgedAt?: string | null;
  resolvedBy?: string | null;
  resolvedAt?: string | null;
  resolution?: string | null;
  resolutionNote?: string | null;
  escalatedTo?: string | null;
  escalatedAt?: string | null;
  escalationReason?: string | null;
  history?: Array<{ at: string | null; status: string; note: string | null; actor: string | null }>;
}

export interface ExceptionOwner {
  id: string;
  name: string;
}

export const EXCEPTION_RESOLUTIONS = {
  retried: "Payment retried",
  refunded: "Refund issued",
  reassigned: "Picker / rider reassigned",
  completed: "Order completed",
  customer_contacted: "Customer contacted",
  false_alarm: "False alarm",
  other: "Other",
} as const;
export type ExceptionResolution = keyof typeof EXCEPTION_RESOLUTIONS;

export const ESCALATION_TARGETS = {
  ops_lead: "Ops lead",
  store_manager: "Store manager",
  delivery_lead: "Delivery lead",
  finance: "Finance",
  leadership: "Leadership",
} as const;
export type EscalationTarget = keyof typeof ESCALATION_TARGETS;

/** HSD Scanner device health row — `scanner` "Devices" tab. Read-only. */
export interface ScannerDevice {
  id: string;
  store: string;
  operator: string;
  lastActivity: string;
  network: string;
  lastSync: string;
  scansToday: string;
  status: Badge;
}

/** One scan-activity / exception / audit feed entry on the `scanner` stream tabs. Read-only. */
export interface ScannerFeedEvent {
  id: string;
  time: string;
  store: string;
  operator: string;
  action: string;
  reference: string;
  device: string;
  status: Badge;
  tab: "Scan activity" | "Exceptions" | "Audit";
  /** ISO timestamp of the event, when known. */
  at?: string | null;
}

/** One immutable barcode-scan event on the `scan-history` feed. Read-only. */
export interface ScanHistoryEvent {
  id: string;
  time: string;
  barcode: string;
  entity: "Product" | "Bag" | "Rack";
  reference: string;
  order: string;
  picker: string;
  device: string;
  status: Badge;
}

/**
 * One immutable audit-log entry (`audit`) — old/new value rendered as an inline diff. Read-only,
 * per the design's own hint: "Events are immutable — you can flag or export, not edit."
 */
export interface AuditEvent {
  id: string;
  event: string;
  user: string;
  module: string;
  record: string;
  oldValue: string;
  newValue: string;
  deviceIp: string;
  time: string;
  role: "Customer" | "Picker" | "Rider" | "Admin";
  details: string;
  tab: "Inventory" | "Orders & refunds" | "Access" | "Config";
  severity?: "info" | "warning" | "critical" | "success";
  /** ISO timestamp, for counting today's events. */
  at?: string;
}
