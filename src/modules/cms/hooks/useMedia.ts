import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mediaService } from "@/services/cms";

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
