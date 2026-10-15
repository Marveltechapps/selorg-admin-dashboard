import { useQuery } from "@tanstack/react-query";
import { fetchWarehouseZones } from "@/services/warehouse/hierarchyService";

export function useWarehouseZones(warehouseId?: string) {
  return useQuery({
    queryKey: ["warehouse-zones", warehouseId ?? "all"],
    queryFn: () => fetchWarehouseZones(warehouseId),
    staleTime: 0,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
}
