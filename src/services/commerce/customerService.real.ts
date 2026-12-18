import { api } from "@/lib/apiClient";
import { shouldFetchNextPage } from "@/lib/pageInfo";
import type { Badge } from "@/types/common";
import type { Customer } from "@/types/commerce";
import type { CustomerNote, CustomerProfileInput, CustomerService, CustomerWalletTxn, NewCustomerInput } from "./customerService";

const base = (id: string) => `/api/v1/admin/customers/${id}`;

export const realCustomerService: CustomerService = {
  async list(): Promise<Customer[]> {
    const all: Customer[] = [];
    let page = 1;
    for (;;) {
      const { data, pagination } = await api.getPaged<Customer[] | { data?: Customer[]; list?: Customer[] }>(
        "/api/v1/admin/customers",
        { page, limit: 100 },
      );
      const rows = Array.isArray(data) ? data : (data.data ?? data.list ?? []);
      all.push(...rows);
      if (!shouldFetchNextPage(page, rows.length, pagination)) break;
      page += 1;
    }
    return all;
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
