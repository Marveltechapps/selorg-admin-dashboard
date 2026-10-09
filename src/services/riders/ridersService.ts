import type { LiveRider, RiderDirectoryEntry } from "@/types/rider";
import type { Badge } from "@/types/common";

export interface RiderStats {
  online: number;
  onDelivery: number;
  available: number;
  delayed: number;
  unassignedOrders: number;
  onTimePercent: string;
}

/** One row in the Performance tab table. */
export type RiderPerformanceRow = (string | Badge)[];

/** One row in the Earnings tab table. */
export type RiderEarningsRow = (string | Badge)[];

/** One row in the Incidents tab table. */
export type RiderIncidentRow = (string | Badge)[];

export interface UnassignedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  address: string;
  items: number;
  total: number;
  waitingMinutes: number;
  priority: "high" | "medium" | "low";
}

export interface AssignOrderResult {
  orderNumber: string;
  riderId: string;
  riderName: string;
}

export interface RidersService {
  listLive(): Promise<LiveRider[]>;
  listDirectory(): Promise<RiderDirectoryEntry[]>;
  getStats(): Promise<RiderStats>;
  getPerformance(): Promise<RiderPerformanceRow[]>;
  getEarnings(): Promise<RiderEarningsRow[]>;
  getIncidents(): Promise<RiderIncidentRow[]>;
  listUnassignedOrders(q?: string): Promise<UnassignedOrder[]>;
  assignOrder(orderId: string, riderId: string, note?: string): Promise<AssignOrderResult>;
  setBreak(riderId: string, onBreak: boolean): Promise<{ name: string; onBreak: boolean }>;
  raiseIncident(riderId: string, detail: string): Promise<{ name: string }>;
  approveSettlement(riderId: string): Promise<{ name: string; amount: number }>;
}
