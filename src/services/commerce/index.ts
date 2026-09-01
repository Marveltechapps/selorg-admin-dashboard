import { mockCustomerService } from "@/services/commerce/customerService.mock";
import { realCustomerService } from "@/services/commerce/customerService.real";
import type { CustomerService } from "@/services/commerce/customerService";
import { mockCxTicketService } from "@/services/commerce/cxTicketService.mock";
import { realCxTicketService } from "@/services/commerce/cxTicketService.real";
import type { CxTicketService } from "@/services/commerce/cxTicketService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const customerService: CustomerService = USE_MOCKS ? mockCustomerService : realCustomerService;
export const cxTicketService: CxTicketService = USE_MOCKS ? mockCxTicketService : realCxTicketService;
