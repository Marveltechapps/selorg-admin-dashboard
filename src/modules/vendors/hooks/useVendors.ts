import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vendorService } from "@/services/vendors";
import type { Vendor } from "@/types/vendor";

const KEY = ["vendors"];

export function useVendors() {
  return useQuery({ queryKey: KEY, queryFn: () => vendorService.list() });
}

export function useSetVendorStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Vendor["status"] }) => vendorService.setStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
