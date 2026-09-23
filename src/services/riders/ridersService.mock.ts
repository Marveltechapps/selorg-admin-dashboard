import type { RidersService, RiderStats } from "./ridersService";
import { SEED_LIVE_RIDERS, SEED_RIDER_DIRECTORY, RIDER_PERFORMANCE_ROWS, RIDER_EARNINGS_ROWS, RIDER_INCIDENT_ROWS } from "./seed";

export const mockRidersService: RidersService = {
  async listLive() {
    return SEED_LIVE_RIDERS;
  },
  async listDirectory() {
    return SEED_RIDER_DIRECTORY;
  },
  async getStats(): Promise<RiderStats> {
    return { online: 48, onDelivery: 31, available: 17, delayed: 6, unassignedOrders: 4, onTimePercent: "96.1%" };
  },
  async getPerformance() {
    return RIDER_PERFORMANCE_ROWS;
  },
  async getEarnings() {
    return RIDER_EARNINGS_ROWS;
  },
  async getIncidents() {
    return RIDER_INCIDENT_ROWS;
  },
  async listUnassignedOrders() {
    return [
      { id: "ORD-001", customerName: "Priya Menon", pickupLocation: "DS-01 Indiranagar", dropLocation: "Indiranagar Zone A", priority: "high", etaMinutes: 12, zone: "Zone A" },
      { id: "ORD-002", customerName: "Vikram Nair", pickupLocation: "DS-02 Koramangala", dropLocation: "Koramangala Zone B", priority: "medium", etaMinutes: 18, zone: "Zone B" },
    ];
  },
  async assignOrder(_orderId, _riderId) {},
};
