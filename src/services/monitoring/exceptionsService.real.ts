import { api } from "@/lib/apiClient";
import type { ExceptionCase, ExceptionOwner } from "@/types/monitoring";
import type { ExceptionsService } from "./exceptionsService";

const BASE = "/api/v1/admin/analytics/live-exceptions";
const action = (id: string, verb: string, body: object) =>
  api.post<ExceptionCase>(`${BASE}/${encodeURIComponent(id)}/${verb}`, body);

export const realExceptionsService: ExceptionsService = {
  async list(): Promise<ExceptionCase[]> {
    const res = await api.get<{ list?: ExceptionCase[] } | ExceptionCase[]>(BASE);
    if (Array.isArray(res)) return res;
    return res.list ?? [];
  },

  owners: () => api.get<ExceptionOwner[]>(`${BASE}/owners`),
  acknowledge: (id, note) => action(id, "acknowledge", note ? { note } : {}),
  assignOwner: (id, ownerId) => action(id, "assign", { ownerId }),
  resolve: (id, resolution, note) => action(id, "resolve", { resolution, note }),
  escalate: (id, escalateTo, reason) => action(id, "escalate", { escalateTo, reason }),
};
