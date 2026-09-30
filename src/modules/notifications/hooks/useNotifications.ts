import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "@/services/notifications";
import type { NotificationEntry } from "@/types/notificationRule";

const KEY = ["notifications"];

export function useNotificationEntries() {
  return useQuery({ queryKey: KEY, queryFn: () => notificationService.list(), refetchInterval: 15_000 });
}

export function useDeliveryLog() {
  return useQuery({
    queryKey: ["notifications-log"],
    queryFn: () => notificationService.deliveryLog(),
    refetchInterval: 8_000,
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
