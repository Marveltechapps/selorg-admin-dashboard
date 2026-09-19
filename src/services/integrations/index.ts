import { realIntegrationService } from "@/services/integrations/integrationService.real";
import type { IntegrationService } from "@/services/integrations/integrationService";

export const integrationService: IntegrationService = realIntegrationService;
