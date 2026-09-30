import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAccessMatrix } from "@/constants/accessMatrix";
import { rolesService, type CreateRoleInput } from "@/services/roles";
import { useAccessMatrixStore } from "@/store/accessMatrixStore";
import { ROLES, type Role } from "@/types/auth";

function asDashboardRole(name: string): Role | null {
  return (ROLES as readonly string[]).includes(name) ? (name as Role) : null;
}

export function useRolesList() {
  return useQuery({ queryKey: ["roles-list"], queryFn: () => rolesService.listRoles(), staleTime: 60_000 });
}

export function useSaveRoleMatrix() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, accessMatrix }: { name: string; accessMatrix: string[] }) =>
      rolesService.saveAccessMatrix(name, accessMatrix),
    onSuccess: (saved, { name, accessMatrix }) => {
      const matrix = isAccessMatrix(saved.accessMatrix) ? saved.accessMatrix : accessMatrix;
      const dashboardRole = asDashboardRole(saved.name) ?? asDashboardRole(name);
      if (dashboardRole) useAccessMatrixStore.getState().setMatrix(dashboardRole, matrix);
      void queryClient.invalidateQueries({ queryKey: ["roles-list"] });
    },
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRoleInput) => rolesService.createRole(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["roles-list"] });
      void queryClient.invalidateQueries({ queryKey: ["roles-kpis"] });
    },
  });
}

export function useRolesKpis() {
  return useQuery({ queryKey: ["roles-kpis"], queryFn: () => rolesService.getKpis(), staleTime: 60_000 });
}
