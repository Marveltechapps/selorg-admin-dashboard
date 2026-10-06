import type { PickingOrder } from "@/types/darkstore";

/** Read-only: picking is driven from the handheld devices; this board only tracks their progress. */
export interface PickingService {
  /** Pass an ISO date string (YYYY-MM-DD) to scope results to that day; omit for today. */
  list(date?: string): Promise<PickingOrder[]>;
}
