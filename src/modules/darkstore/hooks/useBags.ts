import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bagsService } from "@/services/darkstore";

const KEY = ["darkstore-bags"];

export function useBags() {
  return useQuery({ queryKey: KEY, queryFn: () => bagsService.list() });
}

export function useMarkRacked() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, rack }: { id: string; rack: string }) => bagsService.markRacked(id, rack),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
