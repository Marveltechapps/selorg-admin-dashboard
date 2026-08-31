import type { Bag } from "@/types/darkstore";

export interface BagsService {
  list(): Promise<Bag[]>;
  /** Scans a bag onto a staging rack — the one real mutation on this board (request: "Mark
   * racked" action on an "Awaiting rack" card). Moves the bag into the "Racked" tab. */
  markRacked(id: string, rack: string): Promise<Bag>;
}
