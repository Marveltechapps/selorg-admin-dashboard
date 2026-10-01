import type { Badge } from "@/types/common";
import type { CxTicket, CxTicketCounts, CxTicketCreateInput, CxTicketRefundInput } from "@/types/commerce";

export interface CxTicketList {
  tickets: CxTicket[];
  counts: CxTicketCounts;
}

export interface CxTicketService {
  list(): Promise<CxTicket[]>;
  listWithCounts(): Promise<CxTicketList>;
  get(id: string): Promise<CxTicket>;
  create(input: CxTicketCreateInput): Promise<CxTicket>;
  reply(id: string, text: string, internal?: boolean): Promise<CxTicket>;
  setStatus(id: string, status: Badge): Promise<CxTicket>;
  assignAgent(id: string, agent: string): Promise<CxTicket>;
  escalate(id: string, escalateTo: string, reason?: string): Promise<CxTicket>;
  refund(id: string, input: CxTicketRefundInput): Promise<void>;
}
