import { mockIntegrationService } from "@/services/integrations/integrationService.mock";
import { realIntegrationService } from "@/services/integrations/integrationService.real";
import type { IntegrationService } from "@/services/integrations/integrationService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const integrationService: IntegrationService = USE_MOCKS ? mockIntegrationService : realIntegrationService;
