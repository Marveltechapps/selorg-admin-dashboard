import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import type { ScannerDevice, ScannerFeedEvent } from "@/types/monitoring";

export interface ScannerSummary {
  scansToday: number;
  failedToday: number;
  verifiedToday: number;
  openIssues: number;
}

interface ScannerLive {
  devices?: ScannerDevice[];
  logs?: ScannerFeedEvent[];
  summary?: ScannerSummary;
}

export function useScannerLive() {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: ["scanner-live"],
    queryFn: async () => {
      const res = await api.get<ScannerLive>("/api/v1/admin/analytics/scanner-live");
      return {
        devices: res.devices ?? [],
        feed: res.logs ?? [],
        summary: res.summary ?? null,
      };
    },
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

export function useScannerDevices() {
  const query = useScannerLive();
  return { ...query, data: query.data?.devices };
}

export function useScannerFeed() {
  const query = useScannerLive();
  return { ...query, data: query.data?.feed };
}
