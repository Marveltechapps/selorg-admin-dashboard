import { mockSupportTicketService } from "@/services/support/supportTicketService.mock";
import { realSupportTicketService } from "@/services/support/supportTicketService.real";
import type { SupportTicketService } from "@/services/support/supportTicketService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const supportTicketService: SupportTicketService = USE_MOCKS ? mockSupportTicketService : realSupportTicketService;
