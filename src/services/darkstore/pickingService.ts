import type { PickingOrder } from "@/types/darkstore";

export interface EligiblePicker {
  id: string;
  name: string;
  onShift: boolean;
  activeOrders: number;
}

export interface StartPickingResult {
  orderId: string;
  pickerId: string;
  pickerName: string;
}

/** The handheld drives picking; admins can start or finish a pick when the floor needs a hand. */
export interface PickingService {
  /** Pass an ISO date string (YYYY-MM-DD) to scope results to that day; omit for today. */
  list(date?: string): Promise<PickingOrder[]>;
  /** Active pickers of the order's dark store, on-shift and least busy first. */
  eligiblePickers(orderId: string): Promise<EligiblePicker[]>;
  /** Pending pick -> In picking. Omit `pickerId` to keep the assignee or use the picker on shift. */
  start(orderId: string, input: { pickerId?: string; note?: string }): Promise<StartPickingResult>;
  /** In picking -> Picked; every open line is recorded as picked. */
  complete(orderId: string, input?: { note?: string }): Promise<{ orderId: string; linesMarkedPicked: number }>;
}
