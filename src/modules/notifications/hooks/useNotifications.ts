import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "@/services/notifications";
import type { NotificationEntry } from "@/types/notificationRule";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

const KEY = ["notifications"];

export function useNotificationEntries() {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: KEY,
    queryFn: () => notificationService.list(),
    staleTime: 0,
    refetchInterval: connected ? 30_000 : 15_000,
  });
}

export function useDeliveryLog() {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: ["notifications-log"],
    queryFn: () => notificationService.deliveryLog(),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

export function useSetNotificationActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active, kind }: { id: string; active: boolean; kind?: NotificationEntry["kind"] }) =>
      notificationService.setActive(id, active, kind),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useSendTest() {
  return useMutation({ mutationFn: (id: string) => notificationService.sendTest(id) });
}
