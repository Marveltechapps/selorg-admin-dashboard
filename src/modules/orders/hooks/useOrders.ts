import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderService } from "@/services/orders";
import type { OrderActionId } from "@/types/order";
import type { PlaceOrderInput } from "@/services/orders/orderService";

const ORDERS_KEY = ["orders"];
const LOG_KEY = (id: string) => ["orders", id, "log"];

export function useOrders() {
  return useQuery({ queryKey: ORDERS_KEY, queryFn: () => orderService.list(), refetchInterval: 15_000 });
}

export function useOrderLog(orderId: string | undefined) {
  return useQuery({
    queryKey: orderId ? LOG_KEY(orderId) : ["orders", "log", "none"],
    queryFn: () => orderService.getLog(orderId as string),
    enabled: Boolean(orderId),
  });
}

export function useAdvanceStage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orderService.advanceStage(orderId),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
      queryClient.invalidateQueries({ queryKey: LOG_KEY(order.id) });
    },
  });
}

export function useOrderAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderId,
      action,
      values,
    }: {
      orderId: string;
      action: OrderActionId;
      values: Record<string, string>;
    }) => orderService.applyAction(orderId, action, values),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
      queryClient.invalidateQueries({ queryKey: LOG_KEY(order.id) });
    },
  });
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PlaceOrderInput) => orderService.placeOnBehalf(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
  });
}
