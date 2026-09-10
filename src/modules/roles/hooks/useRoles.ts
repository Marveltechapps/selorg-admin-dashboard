import { useQuery } from "@tanstack/react-query";
import { rolesService } from "@/services/roles";

export function useRolesList() {
  return useQuery({ queryKey: ["roles-list"], queryFn: () => rolesService.listRoles(), staleTime: 60_000 });
}

export function useRolesKpis() {
  return useQuery({ queryKey: ["roles-kpis"], queryFn: () => rolesService.getKpis(), staleTime: 60_000 });
}
