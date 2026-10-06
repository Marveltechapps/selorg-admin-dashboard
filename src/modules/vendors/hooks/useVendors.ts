import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vendorService } from "@/services/vendors";
import type { VendorInput } from "@/types/vendor";

const KEY = ["vendors"];

export function useVendors() {
  return useQuery({ queryKey: KEY, queryFn: () => vendorService.list() });
}

function useVendorMutation<T>(fn: (vars: T) => ReturnType<typeof vendorService.approve>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export const useCreateVendor = () => useVendorMutation((input: VendorInput) => vendorService.create(input));

export const useUpdateVendor = () =>
  useVendorMutation(({ id, input }: { id: string; input: Partial<VendorInput> }) => vendorService.update(id, input));

export const useApproveVendor = () => useVendorMutation((id: string) => vendorService.approve(id));

export const useSetVendorStatus = () =>
  useVendorMutation(({ id, status, reason }: { id: string; status: "on_hold" | "offboarded"; reason: string }) =>
    vendorService.setStatus(id, status, reason),
  );
