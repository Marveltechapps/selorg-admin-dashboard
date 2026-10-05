import type { SupportTicket, SupportWorkerKind } from "@/types/supportTicket";

export interface SupportTicketService {
  list(kind: SupportWorkerKind): Promise<SupportTicket[]>;
  get(kind: SupportWorkerKind, id: string): Promise<SupportTicket>;
  reply(kind: SupportWorkerKind, id: string, text: string, internal: boolean): Promise<SupportTicket>;
  assignAgent(kind: SupportWorkerKind, id: string, agent: string): Promise<SupportTicket>;
  setStatus(kind: SupportWorkerKind, id: string, status: SupportTicket["status"]): Promise<SupportTicket>;
}
