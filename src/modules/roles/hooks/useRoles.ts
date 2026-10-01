import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rolesService } from "@/services/roles";
import { useSessionStore } from "@/store/sessionStore";

export function useRbacCatalog() {
  return useQuery({ queryKey: ["rbac-catalog"], queryFn: () => rolesService.getCatalog(), staleTime: 5 * 60_000 });
}

export function useRbacRoles() {
  return useQuery({ queryKey: ["rbac-roles"], queryFn: () => rolesService.listRoles(), staleTime: 30_000 });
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

export function useResetRole() {
  const after = useAfterRoleChange();
  return useMutation({
    mutationFn: (key: string) => rolesService.resetRole(key),
    onSuccess: after,
  });
}
