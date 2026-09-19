import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rosterService } from "@/services/workforce";

const rosterKey = (date: string) => ["workforce-roster", date];
const availKey = (shift: string) => ["roster-available-pickers", shift];

export function useRoster(date: string) {
  return useQuery({ queryKey: rosterKey(date), queryFn: () => rosterService.list(date) });
}

export function useAvailablePickers(shiftName: string, enabled: boolean) {
  return useQuery({
    queryKey: availKey(shiftName),
    queryFn: () => rosterService.availablePickers(shiftName),
    enabled: enabled && !!shiftName,
  });
}

export function useAssignToShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pickerId, shiftName, shiftTime, rosterDate }: { pickerId: string; shiftName: string; shiftTime?: string; rosterDate?: string }) =>
      rosterService.assign(pickerId, shiftName, shiftTime, rosterDate),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["workforce-roster"] });
      queryClient.invalidateQueries({ queryKey: availKey(vars.shiftName) });
    },
  });
}

export function useRemoveFromShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pickerId, shiftName }: { pickerId: string; shiftName: string }) =>
      rosterService.remove(pickerId, shiftName),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["workforce-roster"] });
      queryClient.invalidateQueries({ queryKey: availKey(vars.shiftName) });
    },
  });
}

export function useApproveSwap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rosterService.approveSwap(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workforce-roster"] }),
  });
}

export function useFillGap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rosterService.fillGap(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workforce-roster"] }),
  });
}
