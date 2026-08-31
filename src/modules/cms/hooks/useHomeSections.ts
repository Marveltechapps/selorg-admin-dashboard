import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { homeSectionService } from "@/services/cms";

const KEY = ["cms-home-sections"];

export function useHomeSections() {
  return useQuery({ queryKey: KEY, queryFn: () => homeSectionService.list() });
}

export function useSetSectionEnabled() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) => homeSectionService.setEnabled(id, enabled),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useMoveSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, direction }: { id: string; direction: "up" | "down" }) => homeSectionService.move(id, direction),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
