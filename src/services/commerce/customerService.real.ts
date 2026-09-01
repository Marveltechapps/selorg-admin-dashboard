import { api } from "@/lib/apiClient";
import type { Customer } from "@/types/commerce";
import type { Badge } from "@/types/common";
import type { CustomerService, NewCustomerInput } from "./customerService";

export const realCustomerService: CustomerService = {
  async list(): Promise<Customer[]> {
    const res = await api.get<{ data?: Customer[]; list?: Customer[] } | Customer[]>("/api/v1/admin/customers");
    if (Array.isArray(res)) return res;
    const r = res as { data?: Customer[]; list?: Customer[] };
    return r.data ?? r.list ?? [];
  },

  async creditWallet(id: string, amount: number): Promise<Customer> {
    await api.post(`/api/v1/admin/customers/${id}/wallet/credit`, { amount });
    return api.get<Customer>(`/api/v1/admin/customers/${id}`);
  },

  async setStatus(id: string, status: Badge): Promise<Customer> {
    return api.patch<Customer>(`/api/v1/admin/customers/${id}`, { status });
  },

  async create(input: NewCustomerInput): Promise<Customer> {
    return api.post<Customer>("/api/v1/admin/customers", input);
  },
};
