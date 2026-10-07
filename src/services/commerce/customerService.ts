import type { Badge } from "@/types/common";
import type { Customer } from "@/types/commerce";

export interface NewCustomerInput {
  name: string;
  email?: string;
  phoneNumber?: string;
}

export interface CustomerProfileInput {
  name?: string;
  email?: string;
  phoneNumber?: string;
}

export interface CustomerNote {
  id: string;
  note: string;
  author: string;
  createdAt: string;
}

export interface CustomerWalletTxn {
  id: string;
  type: "credit" | "debit";
  amount: number;
  balanceAfter: number;
  source: string;
  description: string;
  createdAt: string;
}

export interface CustomerService {
  list(): Promise<Customer[]>;
  creditWallet(id: string, amount: number, reason: string): Promise<Customer>;
  setStatus(id: string, status: Badge, reason?: string): Promise<Customer>;
  updateProfile(id: string, input: CustomerProfileInput): Promise<Customer>;
  listNotes(id: string): Promise<CustomerNote[]>;
  addNote(id: string, note: string): Promise<CustomerNote>;
  listWalletTransactions(id: string): Promise<CustomerWalletTxn[]>;
  create(input: NewCustomerInput): Promise<Customer>;
}
