import { mockCustomerService } from "@/services/commerce/customerService.mock";
import type { CustomerService } from "@/services/commerce/customerService";
import { mockCxTicketService } from "@/services/commerce/cxTicketService.mock";
import type { CxTicketService } from "@/services/commerce/cxTicketService";

export const customerService: CustomerService = mockCustomerService;
export const cxTicketService: CxTicketService = mockCxTicketService;
