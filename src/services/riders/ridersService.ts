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
  customerName: string;
  pickupLocation: string;
  dropLocation: string;
  priority: "high" | "medium" | "low";
  etaMinutes: number;
  zone: string;
}

export interface RidersService {
  listLive(): Promise<LiveRider[]>;
  listDirectory(): Promise<RiderDirectoryEntry[]>;
  getStats(): Promise<RiderStats>;
  getPerformance(): Promise<RiderPerformanceRow[]>;
  getEarnings(): Promise<RiderEarningsRow[]>;
  getIncidents(): Promise<RiderIncidentRow[]>;
  listUnassignedOrders(): Promise<UnassignedOrder[]>;
  assignOrder(orderId: string, riderId: string): Promise<void>;
}
