import { realExceptionsService } from "@/services/monitoring/exceptionsService.real";
import type { ExceptionsService } from "@/services/monitoring/exceptionsService";

export const exceptionsService: ExceptionsService = realExceptionsService;
