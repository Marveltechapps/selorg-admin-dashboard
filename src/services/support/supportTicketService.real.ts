import { api } from "@/lib/apiClient";
import type { SupportTicket, SupportWorkerKind } from "@/types/supportTicket";
import type { SupportTicketService } from "./supportTicketService";

export const realSupportTicketService: SupportTicketService = {
  async list(_kind: SupportWorkerKind): Promise<SupportTicket[]> {
    const res = await api.get<{ list?: SupportTicket[] } | SupportTicket[]>("/api/v1/admin/support/tickets");
    if (Array.isArray(res)) return res;
    return (res as { list?: SupportTicket[] }).list ?? [];
  },

  async reply(_kind: SupportWorkerKind, id: string, text: string, internal: boolean): Promise<SupportTicket> {
    return api.post<SupportTicket>(`/api/v1/admin/support/tickets/${id}/notes`, { text, internal });
  },

  async assignAgent(_kind: SupportWorkerKind, id: string, agent: string): Promise<SupportTicket> {
    return api.post<SupportTicket>(`/api/v1/admin/support/tickets/${id}/assign`, { agent });
  },

  async setStatus(_kind: SupportWorkerKind, id: string, status: SupportTicket["status"]): Promise<SupportTicket> {
    return api.patch<SupportTicket>(`/api/v1/admin/support/tickets/${id}`, { status });
  },
};
