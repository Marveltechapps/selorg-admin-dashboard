import type { Badge } from "@/types/common";

export interface IntegrationHealth {
  system: string;
  type: string;
  environment: string;
  lastSync: string;
  latency: string;
  errors24h: number;
  retries: number;
  status: Badge;
}
