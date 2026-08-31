import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { catalogService } from "@/services/catalog";

const KEY = ["catalog-products"];

export function useCatalogProducts() {
  return useQuery({ queryKey: KEY, queryFn: () => catalogService.listProducts() });
}

export function useSetProductPublished() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sku, published }: { sku: string; published: boolean }) =>
      catalogService.setPublished(sku, published),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
