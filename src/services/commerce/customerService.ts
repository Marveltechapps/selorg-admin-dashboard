import type { Badge } from "@/types/common";
import type { Customer } from "@/types/commerce";

export interface CustomerService {
  list(): Promise<Customer[]>;
  creditWallet(id: string, amount: number): Promise<Customer>;
  setStatus(id: string, status: Badge): Promise<Customer>;
}
