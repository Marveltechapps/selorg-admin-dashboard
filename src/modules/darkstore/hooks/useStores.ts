import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import type { DarkStoreCard } from "@/types/darkstore";
import type { Tone } from "@/types/common";

function statusTone(s?: string): Tone {
  const v = (s ?? "").toLowerCase();
  if (v.includes("active") || v.includes("open")) return "green";
  if (v.includes("risk") || v.includes("warn")) return "amber";
  if (v.includes("inactive") || v.includes("closed")) return "red";
  return "green";
}

function inventoryTone(s?: string): Tone {
  const v = (s ?? "").toLowerCase();
  if (v.includes("low")) return "red";
  if (v.includes("medium") || v.includes("ok")) return "amber";
  return "green";
}

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  return (r["data"] ?? r["list"] ?? r["stores"] ?? []) as unknown[];
}

export function useStores() {
  return useQuery({
    queryKey: ["darkstore-stores"],
    queryFn: async (): Promise<DarkStoreCard[]> => {
      try {
        const res = await api.get<unknown>("/api/v1/customer/admin/merch/stores");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return extract(res).map((s: any) => {
          const name = String(s["name"] ?? s["storeName"] ?? s["store"] ?? "Store");
          const idMatch = /^(DS-\d+)/.exec(name);
          return {
            id: String(s["_id"] ?? s["id"] ?? idMatch?.[1] ?? name),
            store: name,
            manager: String(s["manager"] ?? s["managerName"] ?? "—"),
            hours: String(s["hours"] ?? s["operatingHours"] ?? "—"),
            capacityPct: Number(s["capacityPct"] ?? s["fillRate"] ?? 0),
            activeOrders: String(s["activeOrders"] ?? s["activeOrderCount"] ?? "0"),
            pickers: String(s["pickers"] ?? s["pickerCount"] ?? "0"),
            inventory: { label: s["inventoryStatus"] ?? "OK", tone: inventoryTone(s["inventoryStatus"]) },
            status: { label: s["status"] ?? "Active", tone: statusTone(s["status"]) },
          };
        });
      } catch {
        return [];
      }
    },
    staleTime: 60_000,
  });
}
