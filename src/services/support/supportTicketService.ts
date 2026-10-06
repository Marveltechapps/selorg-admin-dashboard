import type { SupportAgent, SupportTicket, SupportWorkerKind } from "@/types/supportTicket";

export interface SupportTicketService {
  list(kind: SupportWorkerKind): Promise<SupportTicket[]>;
  get(kind: SupportWorkerKind, id: string): Promise<SupportTicket>;
  reply(kind: SupportWorkerKind, id: string, text: string, internal: boolean): Promise<SupportTicket>;
  /** Empty `agentId` assigns the ticket to the signed-in user. */
  assignAgent(kind: SupportWorkerKind, id: string, agentId: string): Promise<SupportTicket>;
  setStatus(kind: SupportWorkerKind, id: string, status: SupportTicket["status"]): Promise<SupportTicket>;
  listAgents(kind: SupportWorkerKind): Promise<SupportAgent[]>;
}
