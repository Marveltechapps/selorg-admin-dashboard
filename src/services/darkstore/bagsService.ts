import type { Bag } from "@/types/darkstore";

export interface BagsService {
  /** Pass an ISO date string (YYYY-MM-DD) to scope results to that day; omit for today. */
  list(date?: string): Promise<Bag[]>;
  /** Assigns a bag onto a staging rack and moves it into the Racked tab. */
  markRacked(id: string, rack: string): Promise<Bag>;
  /** The accepted rider collects the racked bag: the order goes out for delivery and the rack is freed. */
  handOver(orderId: string, input?: { note?: string }): Promise<{ orderId: string; rack: string }>;
}
