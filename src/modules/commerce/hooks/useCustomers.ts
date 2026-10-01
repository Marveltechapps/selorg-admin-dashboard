import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customerService } from "@/services/commerce";
import { api } from "@/lib/apiClient";
import type { Badge } from "@/types/common";
import type { Customer } from "@/types/commerce";
import type { NewCustomerInput } from "@/services/commerce/customerService";

const KEY = ["commerce-customers"];
const DETAIL_KEY = ["commerce-customer"];

export function useCustomers() {
  return useQuery({ queryKey: KEY, queryFn: () => customerService.list() });
}

export function useCustomer(id: string | undefined) {
  return useQuery({
    queryKey: [...DETAIL_KEY, id],
    queryFn: () => api.get<Customer>(`/api/v1/admin/customers/${id}`),
    enabled: !!id,
  });
}

function useInvalidateCustomers() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: KEY });
    queryClient.invalidateQueries({ queryKey: DETAIL_KEY });
  };
}

export function useCreditWallet() {
  const invalidate = useInvalidateCustomers();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => customerService.creditWallet(id, amount),
    onSuccess: invalidate,
  });
}

export function useSetCustomerStatus() {
  const invalidate = useInvalidateCustomers();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Badge }) => customerService.setStatus(id, status),
    onSuccess: invalidate,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewCustomerInput) => customerService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
