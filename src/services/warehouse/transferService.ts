import type { Transfer } from "@/types/warehouse";

export interface TransferService {
  list(): Promise<Transfer[]>;
  advance(id: string): Promise<Transfer>;
}
