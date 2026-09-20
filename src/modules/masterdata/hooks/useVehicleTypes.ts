import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export interface VehicleType {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
}

export function useVehicleTypes() {
  return useQuery({
    queryKey: ["vehicle-types"],
    queryFn: () => api.get<VehicleType[]>("/api/v1/admin/vehicle-types"),
  });
}

export interface VehicleTypeInput {
  code: string;
  name: string;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export function useCreateVehicleType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: VehicleTypeInput) => api.post<VehicleType>("/api/v1/admin/vehicle-types", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicle-types"] }),
  });
}

export function useUpdateVehicleType(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<VehicleTypeInput>) => api.put<VehicleType>(`/api/v1/admin/vehicle-types/${id}`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicle-types"] }),
  });
}

export function useDeleteVehicleType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/v1/admin/vehicle-types/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicle-types"] }),
  });
}
