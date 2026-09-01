import { api } from "@/lib/apiClient";
import type { Vendor } from "@/types/vendor";
import type { VendorService } from "./vendorService";

export const realVendorService: VendorService = {
  async list(): Promise<Vendor[]> {
    const res = await api.get<{ list?: Vendor[]; vendors?: Vendor[] } | Vendor[]>("/api/v1/admin/vendor/vendors");
    if (Array.isArray(res)) return res;
    const r = res as { list?: Vendor[]; vendors?: Vendor[] };
    return r.list ?? r.vendors ?? [];
  },

  async setStatus(id: string, status: Vendor["status"]): Promise<Vendor> {
    return api.patch<Vendor>(`/api/v1/admin/vendor/vendors/${id}/stage`, { stage: status });
  },
};
