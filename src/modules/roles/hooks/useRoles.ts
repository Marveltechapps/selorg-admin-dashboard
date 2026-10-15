import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rolesService, type CreateRoleInput } from "@/services/roles";
import { useSessionStore } from "@/store/sessionStore";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

export function useRbacCatalog() {
  return useQuery({ queryKey: ["rbac-catalog"], queryFn: () => rolesService.getCatalog(), staleTime: 5 * 60_000 });
}

/** Grants and user counts change from other admins' sessions; kept live. */
export function useRbacRoles() {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: ["rbac-roles"],
    queryFn: () => rolesService.listRoles(),
    staleTime: 0,
    refetchInterval: connected ? 60_000 : 20_000,
  });
}

/** After a role edit, re-read our own grants in case the edited role is the signed-in one. */
function useAfterRoleChange() {
  const queryClient = useQueryClient();
  const refresh = useSessionStore((s) => s.refresh);
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["rbac-roles"] });
    void refresh();
  };
}

export function useSaveRolePermissions() {
  const after = useAfterRoleChange();
  return useMutation({
    mutationFn: ({ key, permissions }: { key: string; permissions: string[] }) =>
      rolesService.saveRolePermissions(key, permissions),
    onSuccess: after,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRoleInput) => rolesService.createRole(input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["rbac-roles"] }),
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => rolesService.deleteRole(key),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["rbac-roles"] }),
  });
}

export function useResetRole() {
  const after = useAfterRoleChange();
  return useMutation({
    mutationFn: (key: string) => rolesService.resetRole(key),
    onSuccess: after,
  });
}
