import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rosterService } from "@/services/workforce";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

const rosterKey = (date: string) => ["workforce-roster", date];
const AVAIL = "roster-available-pickers";

export function useRoster(date: string) {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: rosterKey(date),
    queryFn: () => rosterService.list(date),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

export function useAvailablePickers(shiftId: string, enabled: boolean) {
  return useQuery({
    queryKey: [AVAIL, shiftId],
    queryFn: () => rosterService.availablePickers(shiftId),
    enabled: enabled && !!shiftId,
    staleTime: 0,
  });
}

function useRosterMutation<V>(fn: (vars: V) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["workforce-roster"] });
      queryClient.invalidateQueries({ queryKey: [AVAIL] });
    },
  });
}

export function useAssignToShift() {
  return useRosterMutation(({ shiftId, pickerId }: { shiftId: string; pickerId: string }) => rosterService.assign(shiftId, pickerId));
}

export function useSwapShift() {
  return useRosterMutation(({ pickerId, fromShiftId, toShiftId }: { pickerId: string; fromShiftId: string; toShiftId: string }) =>
    rosterService.swap(pickerId, fromShiftId, toShiftId),
  );
}

export function useRemoveFromShift() {
  return useRosterMutation(({ shiftId, pickerId, reason }: { shiftId: string; pickerId: string; reason?: string }) =>
    rosterService.remove(shiftId, pickerId, reason),
  );
}

export function useRemindShift() {
  return useMutation({ mutationFn: (shiftId: string) => rosterService.remind(shiftId) });
}

export function useApproveSwap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rosterService.approveSwap(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workforce-roster"] }),
  });
}
