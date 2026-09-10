import type { LiveRider, RiderDirectoryEntry } from "@/types/rider";

export interface RiderStats {
  online: number;
  onDelivery: number;
  available: number;
  delayed: number;
  unassignedOrders: number;
  onTimePercent: string;
}

export interface RidersService {
  listLive(): Promise<LiveRider[]>;
  listDirectory(): Promise<RiderDirectoryEntry[]>;
  getStats(): Promise<RiderStats>;
}
