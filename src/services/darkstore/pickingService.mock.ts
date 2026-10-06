import { createMockTable, mockDelay } from "@/services/mockDb";
import { SEED_PICKING_ORDERS } from "@/services/darkstore/pickingSeed";
import type { PickingOrder } from "@/types/darkstore";
import type { PickingService } from "@/services/darkstore/pickingService";

const table = createMockTable<PickingOrder>("selorg.darkstore.picking-orders", SEED_PICKING_ORDERS);

export const mockPickingService: PickingService = {
  async list(_date?: string) {
    await mockDelay();
    return table.all();
  },
};
