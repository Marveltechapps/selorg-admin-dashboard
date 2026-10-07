import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersService } from "@/services/system";
import type { AdminUserInput, AdminUserUpdate } from "@/services/system/usersService";

const KEY = ["system-users"];

export function useSystemUsers() {
  return useQuery({ queryKey: KEY, queryFn: () => usersService.list() });
}

export function useSetUserActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => usersService.setActive(id, active),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useCreateAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AdminUserInput) => usersService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: AdminUserUpdate }) => usersService.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUserAccess(id: string | undefined) {
  return useQuery({
    queryKey: ["user-access", id ?? ""],
    queryFn: () => usersService.getAccess(id!),
    enabled: Boolean(id),
  });
}

export function useUpdateUserAccess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: import("@/services/system/usersService").UserLocationAccessUpdate }) =>
      usersService.updateAccess(id, input),
    onSuccess: (_d, vars) => {
      void queryClient.invalidateQueries({ queryKey: ["user-access", vars.id] });
      void queryClient.invalidateQueries({ queryKey: ["system-users"] });
    },
  });
}

export function useAssignUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, roleKey }: { id: string; roleKey: string }) => usersService.assignRole(id, roleKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["rbac-roles"] });
    },
  });
}

export function useResetUserPassword() {
  return useMutation({ mutationFn: (id: string) => usersService.resetPassword(id) });
}

export function useSendUserOtp() {
  return useMutation({
    mutationFn: (input: { email: string; name: string }) => usersService.sendOtp(input.email, input.name),
  });
}

export function useVerifyUserOtp() {
  return useMutation({
    mutationFn: ({ email, otp, verificationRequestId }: { email: string; otp: string; verificationRequestId: string }) =>
      usersService.verifyOtp(email, otp, verificationRequestId),
  });
}
