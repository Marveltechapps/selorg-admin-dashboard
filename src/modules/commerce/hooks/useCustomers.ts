import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customerService } from "@/services/commerce";
import { api } from "@/lib/apiClient";
import type { Badge } from "@/types/common";
import type { Customer } from "@/types/commerce";
import type { CustomerProfileInput, NewCustomerInput } from "@/services/commerce/customerService";

const KEY = ["commerce-customers"];
const DETAIL_KEY = ["commerce-customer"];
const NOTES_KEY = ["commerce-customer-notes"];
const WALLET_TXN_KEY = ["commerce-customer-wallet-txns"];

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

export function useCustomerNotes(id: string | undefined) {
  return useQuery({
    queryKey: [...NOTES_KEY, id],
    queryFn: () => customerService.listNotes(id!),
    enabled: !!id,
  });
}

export function useCustomerWalletTransactions(id: string | undefined) {
  return useQuery({
    queryKey: [...WALLET_TXN_KEY, id],
    queryFn: () => customerService.listWalletTransactions(id!),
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
  const queryClient = useQueryClient();
  const invalidate = useInvalidateCustomers();
  return useMutation({
    mutationFn: ({ id, amount, reason }: { id: string; amount: number; reason: string }) =>
      customerService.creditWallet(id, amount, reason),
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: WALLET_TXN_KEY });
    },
  });
}

export function useSetCustomerStatus() {
  const invalidate = useInvalidateCustomers();
  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: Badge; reason?: string }) =>
      customerService.setStatus(id, status, reason),
    onSuccess: invalidate,
  });
}

export function useUpdateCustomerProfile() {
  const invalidate = useInvalidateCustomers();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CustomerProfileInput }) => customerService.updateProfile(id, input),
    onSuccess: invalidate,
  });
}

export function useAddCustomerNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) => customerService.addNote(id, note),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTES_KEY }),
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewCustomerInput) => customerService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
