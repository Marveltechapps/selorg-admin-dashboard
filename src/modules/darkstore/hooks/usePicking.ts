import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { pickingService } from "@/services/darkstore";

const KEY = ["darkstore-picking-orders"];

export function usePickingOrders() {
  return useQuery({ queryKey: KEY, queryFn: () => pickingService.list() });
}

export function useReassignPicker() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, picker }: { id: string; picker: string }) => pickingService.reassignPicker(id, picker),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
