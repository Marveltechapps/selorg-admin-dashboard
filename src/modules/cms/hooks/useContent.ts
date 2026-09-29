import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { contentService } from "@/services/cms";
import type { ContentDraftInput, ContentPatch } from "@/services/cms/contentService";
import type { ContentStage } from "@/types/contentItem";

const KEY = ["cms-content"];

export function useContentItems() {
  return useQuery({ queryKey: KEY, queryFn: () => contentService.list() });
}

export function useSetContentStage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: ContentStage }) => contentService.setStage(id, stage),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useCreateContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ContentDraftInput) => contentService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ContentPatch }) => contentService.update(id, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
