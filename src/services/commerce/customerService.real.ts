import { api } from "@/lib/apiClient";
import type { Badge } from "@/types/common";
import type { Customer } from "@/types/commerce";
import type { CustomerNote, CustomerProfileInput, CustomerService, CustomerWalletTxn, NewCustomerInput } from "./customerService";

const base = (id: string) => `/api/v1/admin/customers/${id}`;

export const realCustomerService: CustomerService = {
  async list(): Promise<Customer[]> {
    const res = await api.get<{ data?: Customer[]; list?: Customer[] } | Customer[]>("/api/v1/admin/customers");
    if (Array.isArray(res)) return res;
    const r = res as { data?: Customer[]; list?: Customer[] };
    return r.data ?? r.list ?? [];
  },

  async creditWallet(id: string, amount: number, reason: string): Promise<Customer> {
    await api.post(`${base(id)}/wallet/credit`, { amount, reason });
    return api.get<Customer>(base(id));
  },

  async setStatus(id: string, status: Badge, reason?: string): Promise<Customer> {
    return api.patch<Customer>(base(id), { status: status.label, ...(reason ? { reason } : {}) });
  },

  async updateProfile(id: string, input: CustomerProfileInput): Promise<Customer> {
    return api.patch<Customer>(base(id), input);
  },

  async listNotes(id: string): Promise<CustomerNote[]> {
    const res = await api.get<CustomerNote[]>(`${base(id)}/notes`, { limit: 100 });
    return Array.isArray(res) ? res : [];
  },

  async addNote(id: string, note: string): Promise<CustomerNote> {
    return api.post<CustomerNote>(`${base(id)}/notes`, { note });
  },

  async listWalletTransactions(id: string): Promise<CustomerWalletTxn[]> {
    const res = await api.get<CustomerWalletTxn[]>(`${base(id)}/wallet/transactions`, { limit: 20 });
    return Array.isArray(res) ? res : [];
  },

  async create(input: NewCustomerInput): Promise<Customer> {
    return api.post<Customer>("/api/v1/admin/customers", input);
  },
};
