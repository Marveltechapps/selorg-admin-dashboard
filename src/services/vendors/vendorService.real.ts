import { api } from "@/lib/apiClient";
import type { Vendor, VendorCategory, VendorInput, VendorPaymentTerms, VendorStatus } from "@/types/vendor";
import type { VendorService } from "./vendorService";

const BASE = "/api/v1/admin/vendor/vendors";
const STATUSES: VendorStatus[] = ["pending", "active", "on_hold", "offboarded"];

interface VendorDoc {
  _id: string;
  vendorCode?: string;
  code?: string;
  vendorName?: string;
  name?: string;
  category?: string;
  contact?: { name?: string; phone?: string; email?: string };
  address?: { line1?: string; city?: string; state?: string; pincode?: string; zipCode?: string };
  taxInfo?: { gstin?: string; pan?: string };
  paymentTerms?: string;
  leadTimeDays?: number;
  status?: string;
  statusReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function toVendor(d: VendorDoc): Vendor {
  return {
    id: d._id,
    code: d.vendorCode ?? d.code ?? "",
    vendorName: d.vendorName ?? d.name ?? "Unnamed vendor",
    category: (d.category ?? "Other") as VendorCategory,
    contact: { name: d.contact?.name ?? "", phone: d.contact?.phone ?? "", email: d.contact?.email ?? "" },
    address: {
      line1: d.address?.line1 ?? "",
      city: d.address?.city ?? "",
      state: d.address?.state ?? "",
      pincode: d.address?.pincode ?? d.address?.zipCode ?? "",
    },
    taxInfo: { gstin: d.taxInfo?.gstin ?? "", pan: d.taxInfo?.pan ?? "" },
    paymentTerms: (d.paymentTerms ?? "net15") as VendorPaymentTerms,
    leadTimeDays: d.leadTimeDays ?? 2,
    status: STATUSES.includes(d.status as VendorStatus) ? (d.status as VendorStatus) : "pending",
    statusReason: d.statusReason || undefined,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
  };
}

export const realVendorService: VendorService = {
  async list() {
    const res = await api.get<{ vendors?: VendorDoc[] } | VendorDoc[]>(BASE, { limit: 200 });
    const docs = Array.isArray(res) ? res : (res.vendors ?? []);
    return docs.map(toVendor);
  },
  async create(input: VendorInput) {
    return toVendor(await api.post<VendorDoc>(BASE, input));
  },
  async update(id, input) {
    return toVendor(await api.put<VendorDoc>(`${BASE}/${id}`, input));
  },
  async approve(id) {
    return toVendor(await api.post<VendorDoc>(`${BASE}/${id}/approve`, {}));
  },
  async setStatus(id, status, reason) {
    return toVendor(await api.patch<VendorDoc>(`${BASE}/${id}/status`, { status, reason }));
  },
};
