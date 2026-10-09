import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { bulkOrderService } from "@/services/bulkOrders";
import { useSessionStore } from "@/store/sessionStore";
import type { AdminUser } from "@/types/auth";
import type { BulkOrderStatus, BulkPaymentStatus, CreateBulkOrderInput, UpdateBulkOrderInput } from "@/types/bulkOrder";

const KEY = ["bulk-orders"];

export function useBulkOrders() {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: KEY,
    queryFn: () => bulkOrderService.list(),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

function useActor() {
  const user = useSessionStore((s: { user: AdminUser | null }) => s.user);
  return user ? `${user.name} · ${user.role}` : "Admin";
}

export function useCreateBulkOrder() {
  const queryClient = useQueryClient();
  const by = useActor();
  return useMutation({
    mutationFn: (input: CreateBulkOrderInput) => bulkOrderService.create(input, by),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useBulkOrderOptions(enabled: boolean) {
  return useQuery({ queryKey: [...KEY, "options"], queryFn: () => bulkOrderService.options(), enabled, staleTime: 5 * 60_000 });
}

export function useBulkProducts(storeId: string, enabled: boolean) {
  return useQuery({
    queryKey: [...KEY, "products", storeId],
    queryFn: () => bulkOrderService.products(storeId),
    enabled: enabled && Boolean(storeId),
    staleTime: 30_000,
  });
}

export function useUpdateBulkOrder() {
  const queryClient = useQueryClient();
  const by = useActor();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateBulkOrderInput }) => bulkOrderService.update(id, input, by),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useCancelBulkOrder() {
  const queryClient = useQueryClient();
  const by = useActor();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => bulkOrderService.cancel(id, reason, by),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useSetBulkOrderStatus() {
  const queryClient = useQueryClient();
  const by = useActor();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: BulkOrderStatus; note?: string }) =>
      bulkOrderService.setStatus(id, status, by, note),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useSetBulkPaymentStatus() {
  const queryClient = useQueryClient();
  const by = useActor();
  return useMutation({
    mutationFn: ({ id, paymentStatus }: { id: string; paymentStatus: BulkPaymentStatus }) =>
      bulkOrderService.setPaymentStatus(id, paymentStatus, by),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useAssignBulkStaff() {
  const queryClient = useQueryClient();
  const by = useActor();
  return useMutation({
    mutationFn: ({ id, role, name }: { id: string; role: "picker" | "rider"; name: string }) =>
      role === "picker" ? bulkOrderService.assignPicker(id, name, by) : bulkOrderService.assignRider(id, name, by),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
