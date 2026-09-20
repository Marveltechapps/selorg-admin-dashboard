import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export interface City {
  id: string;
  code: string;
  name: string;
  state?: string;
}

export interface Zone {
  id: string;
  name: string;
  code?: string;
  cityId?: string;
  cityName?: string;
  status: string;
  type?: string;
  color?: string;
  areaSqKm?: number;
}

export function useCities() {
  return useQuery({
    queryKey: ["cities"],
    // listCities: res.json({success, data:[...], pagination}) → handleResponse returns data array directly
    queryFn: () => api.get<City[]>("/api/v1/admin/cities"),
  });
}

export function useZones(params?: { cityId?: string; status?: string; search?: string }) {
  const qs = new URLSearchParams({ limit: "100" });
  if (params?.cityId) qs.set("cityId", params.cityId);
  if (params?.status) qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);

  return useQuery({
    queryKey: ["zones", params],
    // listZones: res.json({success, data:[...], pagination}) → handleResponse returns data array
    queryFn: () => api.get<Zone[]>(`/api/v1/admin/zones?${qs}`),
  });
}

export interface ZoneInput {
  name: string;
  code?: string;
  cityId: string;
  type?: string;
  status?: string;
  color?: string;
  areaSqKm?: number;
}

export function useCreateZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ZoneInput) => api.post<Zone>("/api/v1/admin/zones", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["zones"] }),
  });
}

export function useUpdateZone(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<ZoneInput>) => api.put<Zone>(`/api/v1/admin/zones/${id}`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["zones"] }),
  });
}

export function useDeleteZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/v1/admin/zones/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["zones"] }),
  });
}
