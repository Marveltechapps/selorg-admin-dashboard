import { realSupportTicketService } from "@/services/support/supportTicketService.real";
import type { SupportTicketService } from "@/services/support/supportTicketService";

export const supportTicketService: SupportTicketService = realSupportTicketService;
