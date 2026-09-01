import type { Badge } from "@/types/common";
import type { Customer } from "@/types/commerce";

export interface NewCustomerInput {
  name: string;
  email?: string;
  phoneNumber?: string;
}

export interface CustomerService {
  list(): Promise<Customer[]>;
  creditWallet(id: string, amount: number): Promise<Customer>;
  setStatus(id: string, status: Badge): Promise<Customer>;
  create(input: NewCustomerInput): Promise<Customer>;
}
