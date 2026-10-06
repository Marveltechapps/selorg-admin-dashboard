import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { shiftsService } from "@/services/workforce";
import type { CreateShiftTemplateInput } from "@/services/workforce/shiftsService";
import { pickerSlotsService } from "@/services/workforce/pickerSlotsService";
import type { CreatePickerSlotInput } from "@/services/workforce/pickerSlotsService";

const KEY = ["workforce-shifts"];

export function useShiftTemplates() {
  return useQuery({ queryKey: KEY, queryFn: () => shiftsService.list() });
}

export function useCreateShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateShiftTemplateInput) => shiftsService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useActivateShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => shiftsService.activate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof shiftsService.update>[1] }) =>
      shiftsService.update(id, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDuplicateShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => shiftsService.duplicate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useShiftTemplateImpact(id: string | undefined) {
  return useQuery({
    queryKey: [...KEY, "impact", id],
    queryFn: () => shiftsService.impact(id!),
    enabled: !!id,
    staleTime: 0,
  });
}

export function useDeleteShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => shiftsService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

// ─── Picker daily slot hooks ──────────────────────────────────────────────────

const SLOTS_KEY = (date: string) => ["picker-slots", date];

export function usePickerSlots(date: string) {
  return useQuery({
    queryKey: SLOTS_KEY(date),
    queryFn: () => pickerSlotsService.list(date),
    enabled: !!date,
  });
}

export function useCreatePickerSlot(date: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePickerSlotInput) => pickerSlotsService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SLOTS_KEY(date) }),
  });
}

export function useCancelPickerSlot(date: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pickerSlotsService.cancel(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SLOTS_KEY(date) }),
  });
}
