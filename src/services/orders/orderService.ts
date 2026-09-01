import type { Order, OrderActionId, OrderLogEntry } from "@/types/order";

export interface PlaceOrderInput {
  customerId: string;
  items: { productId: string; quantity: number }[];
  paymentMethod?: string;
  deliveryNotes?: string;
  couponCode?: string;
}

export interface OrderService {
  list(): Promise<Order[]>;
  get(id: string): Promise<Order | undefined>;
  getLog(id: string): Promise<OrderLogEntry[]>;
  advanceStage(id: string): Promise<Order>;
  applyAction(id: string, action: OrderActionId, values: Record<string, string>): Promise<Order>;
  placeOnBehalf(input: PlaceOrderInput): Promise<Order>;
}
