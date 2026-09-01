import { mockExceptionsService } from "@/services/monitoring/exceptionsService.mock";
import { realExceptionsService } from "@/services/monitoring/exceptionsService.real";
import type { ExceptionsService } from "@/services/monitoring/exceptionsService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const exceptionsService: ExceptionsService = USE_MOCKS ? mockExceptionsService : realExceptionsService;
