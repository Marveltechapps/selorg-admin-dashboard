import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import type { ScannerDevice, ScannerFeedEvent } from "@/types/monitoring";

interface ScannerLive {
  devices?: ScannerDevice[];
  logs?: ScannerFeedEvent[];
}

export function useScannerLive() {
  return useQuery({
    queryKey: ["scanner-live"],
    queryFn: async () => {
      const res = await api.get<ScannerLive>("/api/v1/admin/analytics/scanner-live");
      return {
        devices: res.devices ?? [],
        feed: res.logs ?? [],
      };
    },
    refetchInterval: 8_000,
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
