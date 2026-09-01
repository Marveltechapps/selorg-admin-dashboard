import { mockOrderService } from "@/services/orders/orderService.mock";
import { realOrderService } from "@/services/orders/orderService.real";
import type { OrderService } from "@/services/orders/orderService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const orderService: OrderService = USE_MOCKS ? mockOrderService : realOrderService;
