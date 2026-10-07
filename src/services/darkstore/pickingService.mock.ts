import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_PICKING_ORDERS } from "@/services/darkstore/pickingSeed";
import type { PickingOrder } from "@/types/darkstore";
import type { PickingService } from "@/services/darkstore/pickingService";

const table = createMockTable<PickingOrder>("selorg.darkstore.picking-orders", SEED_PICKING_ORDERS);

function move(orderId: string, from: PickingOrder["stage"], patch: (o: PickingOrder) => PickingOrder): PickingOrder {
  let updated: PickingOrder | undefined;
  table.update((rows) =>
    rows.map((o) => {
      if (o.id !== orderId || o.stage !== from) return o;
      updated = patch(o);
      return updated;
    }),
  );
  if (!updated) throw new MockApiError(`Order ${orderId} is not ${from.toLowerCase()}`);
  return updated;
}

export const mockPickingService: PickingService = {
  async list(_date?: string) {
    await mockDelay();
    return table.all();
  },

  async eligiblePickers(_orderId) {
    await mockDelay();
    return [{ id: "mock-picker", name: "Floor picker", onShift: true, activeOrders: 0 }];
  },

  async start(orderId, input) {
    await mockDelay(220);
    const pickerName = input.pickerId ? "Floor picker" : "Picker on shift";
    move(orderId, "Pending pick", (o) => ({
      ...o,
      stage: "In picking",
      picker: pickerName,
      status: { label: "In picking", tone: "blue" },
    }));
    return { orderId, pickerId: input.pickerId ?? "mock-picker", pickerName };
  },

  async complete(orderId) {
    await mockDelay(220);
    let open = 0;
    move(orderId, "In picking", (o) => {
      open = o.items - o.picked;
      return { ...o, stage: "Picked", tab: "Picked", picked: o.items, status: { label: "Picked", tone: "green" } };
    });
    return { orderId, linesMarkedPicked: open };
  },
};
