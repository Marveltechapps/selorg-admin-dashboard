import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mediaService } from "@/services/cms";
import type { MediaEditInput, MediaReplaceInput, MediaUploadInput } from "@/services/cms/mediaService";

const KEY = ["cms-media"];

export function useMediaAssets() {
  return useQuery({ queryKey: KEY, queryFn: () => mediaService.list() });
}

export function useArchiveAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mediaService.archive(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUploadAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: MediaUploadInput) => mediaService.upload(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: MediaEditInput }) => mediaService.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useReplaceAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: MediaReplaceInput }) => mediaService.replace(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, currentUrl }: { id: string; currentUrl?: string }) => mediaService.remove(id, currentUrl),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
