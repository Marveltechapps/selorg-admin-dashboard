import type { RidersService, RiderStats } from "./ridersService";
import { SEED_LIVE_RIDERS, SEED_RIDER_DIRECTORY } from "./seed";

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
};
