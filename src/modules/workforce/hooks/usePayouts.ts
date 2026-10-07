import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { payoutsService } from "@/services/workforce";
import type { PayoutWorkforce } from "@/types/workforce";

const KEY = ["workforce-payouts"];

export function usePayouts() {
  return useQuery({ queryKey: KEY, queryFn: () => payoutsService.list() });
}

export function usePayoutRun(id: string | null) {
  return useQuery({
    queryKey: [...KEY, "detail", id],
    queryFn: () => payoutsService.get(id!),
    enabled: !!id,
  });
}

export function useGeneratePayoutRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ weekStart, workforce }: { weekStart: string; workforce: PayoutWorkforce }) =>
      payoutsService.generate(weekStart, workforce),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useApprovePayoutRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => payoutsService.approveRun(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
