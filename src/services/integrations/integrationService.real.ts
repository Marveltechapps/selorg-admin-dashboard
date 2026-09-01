import { api } from "@/lib/apiClient";
import type { IntegrationHealth } from "@/types/integration";
import type { IntegrationService } from "./integrationService";

export const realIntegrationService: IntegrationService = {
  async list(): Promise<IntegrationHealth[]> {
    const res = await api.get<{ list?: IntegrationHealth[] } | IntegrationHealth[]>("/api/v1/admin/integrations/health");
    if (Array.isArray(res)) return res;
    return (res as { list?: IntegrationHealth[] }).list ?? [];
  },

  async testConnection(system: string): Promise<IntegrationHealth> {
    return api.post<IntegrationHealth>(`/api/v1/admin/integrations/${system}/test`);
  },
};
