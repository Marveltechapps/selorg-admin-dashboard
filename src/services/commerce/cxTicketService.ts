import type { Badge } from "@/types/common";
import type { CxTicket } from "@/types/commerce";

export interface CxTicketService {
  list(): Promise<CxTicket[]>;
  reply(id: string, text: string): Promise<CxTicket>;
  setStatus(id: string, status: Badge): Promise<CxTicket>;
  assignAgent(id: string, agent: string): Promise<CxTicket>;
}
