import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { homeSectionService } from "@/services/cms";
import type { HomeBuilderInput } from "@/types/homeSection";

const KEY = ["cms-home-sections"];
const COLLECTIONS_KEY = ["cms-home-collections"];
const PUBLISH_KEY = ["cms-home-publish-state"];

/** Every builder edit can change what is unpublished, so the publish bar refreshes with the list. */
function refreshBuilder(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: KEY });
  void queryClient.invalidateQueries({ queryKey: PUBLISH_KEY });
}

export function useHomeSections() {
  return useQuery({ queryKey: KEY, queryFn: () => homeSectionService.list() });
}

export function useHomePublishState() {
  return useQuery({ queryKey: PUBLISH_KEY, queryFn: () => homeSectionService.publishState(), refetchInterval: 30_000 });
}

export function usePublishHome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => homeSectionService.publish(),
    onSettled: () => refreshBuilder(queryClient),
  });
}

export function useRevertHome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => homeSectionService.revert(),
    onSettled: () => refreshBuilder(queryClient),
  });
}

export function useSetSectionEnabled() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) => homeSectionService.setEnabled(id, enabled),
    onSuccess: () => refreshBuilder(queryClient),
  });
}

export function useMoveSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, direction }: { id: string; direction: "up" | "down" }) => homeSectionService.move(id, direction),
    onSuccess: () => refreshBuilder(queryClient),
  });
}

export function useHomeCollections(enabled = true) {
  return useQuery({ queryKey: COLLECTIONS_KEY, queryFn: () => homeSectionService.collections(), enabled });
}

export function useCreateHomeSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: HomeBuilderInput) => homeSectionService.create(input),
    onSuccess: () => refreshBuilder(queryClient),
  });
}

export function useUpdateHomeSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: HomeBuilderInput }) => homeSectionService.update(id, input),
    onSuccess: () => refreshBuilder(queryClient),
  });
}

export function useRemoveHomeSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => homeSectionService.remove(id),
    onSuccess: () => refreshBuilder(queryClient),
  });
}

export function useRemoveHomeSlide() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sectionId, bannerId }: { sectionId: string; bannerId: string }) =>
      homeSectionService.removeSlide(sectionId, bannerId),
    onSuccess: () => refreshBuilder(queryClient),
  });
}
