import type { PickingOrder } from "@/types/darkstore";

export interface PickingService {
  list(): Promise<PickingOrder[]>;
  /** Hands a queued or in-progress order to a different picker — the one real mutation on this
   * board (request: "Reassign picker" action on a queue card). A "Pending" order also moves to
   * "Assigned" once it has a named picker. */
  reassignPicker(id: string, picker: string): Promise<PickingOrder>;
}
