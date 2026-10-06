import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export interface WarehouseOption {
  _id: string;
  name: string;
  code: string;
  type?: string;
  status?: boolean;
}

/** Warehouses only (dark stores excluded), for pickers and filters. */
export function useWarehouseOptions() {
  return useQuery({
    queryKey: ["warehouse-options"],
    queryFn: async (): Promise<WarehouseOption[]> => {
      const res = await api.get<WarehouseOption[] | { data?: WarehouseOption[] }>("/api/v1/admin/warehouses");
      const list = Array.isArray(res) ? res : (res.data ?? []);
      return list.filter((w) => w.type !== "dark_store");
    },
    staleTime: 60_000,
  });
}
