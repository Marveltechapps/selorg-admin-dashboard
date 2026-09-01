import { api } from "@/lib/apiClient";
import type { Grn } from "@/types/warehouse";
import type { GrnService } from "./grnService";

// Warehouse inbound GRN endpoint (mounted at /api/v1/warehouse)
const BASE = "/api/v1/warehouse/inbound/grns";

export const realGrnService: GrnService = {
  async list(): Promise<Grn[]> {
    const res = await api.get<{ list?: Grn[]; grns?: Grn[] } | Grn[]>(BASE);
    if (Array.isArray(res)) return res;
    const r = res as { list?: Grn[]; grns?: Grn[] };
    return r.list ?? r.grns ?? [];
  },

  async startReceiving(id: string): Promise<Grn> {
    return api.post<Grn>(`${BASE}/${id}/start`);
  },

  async verifyQuantity(id: string): Promise<Grn> {
    // No dedicated verify-quantity endpoint — log a discrepancy note
    return api.post<Grn>(`${BASE}/${id}/discrepancy`, { action: "verify" });
  },

  async sendToQc(id: string): Promise<Grn> {
    // Route to QC inspection creation for this GRN
    return api.post<Grn>(`/api/v1/warehouse/qc/inspections`, { grnId: id });
  },

  async accept(id: string): Promise<Grn> {
    return api.post<Grn>(`${BASE}/${id}/complete`);
  },

  async reject(id: string): Promise<Grn> {
    return api.post<Grn>(`${BASE}/${id}/discrepancy`, { action: "reject" });
  },

  async raiseDebitNote(id: string): Promise<Grn> {
    return api.post<Grn>(`${BASE}/${id}/discrepancy`, { action: "debit_note" });
  },

  async generateGrn(id: string): Promise<Grn> {
    return api.post<Grn>(`${BASE}/${id}/complete`);
  },
};
