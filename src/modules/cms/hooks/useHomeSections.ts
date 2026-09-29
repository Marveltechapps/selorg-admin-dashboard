import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { homeSectionService } from "@/services/cms";
import type { HomeBuilderInput } from "@/types/homeSection";

const KEY = ["cms-home-sections"];
const COLLECTIONS_KEY = ["cms-home-collections"];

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

export function useHomeCollections() {
  return useQuery({ queryKey: COLLECTIONS_KEY, queryFn: () => homeSectionService.collections() });
}

export function useCreateHomeSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: HomeBuilderInput) => homeSectionService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateHomeSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: HomeBuilderInput }) => homeSectionService.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useRemoveHomeSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => homeSectionService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useRemoveHomeSlide() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sectionId, bannerId }: { sectionId: string; bannerId: string }) =>
      homeSectionService.removeSlide(sectionId, bannerId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
