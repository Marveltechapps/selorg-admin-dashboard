import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import type { WhInventoryRow } from "@/types/warehouse";
import type { Tone } from "@/types/common";

function statusTone(s?: string): Tone {
  const v = (s ?? "").toLowerCase();
  if (v.includes("ok") || v.includes("good") || v.includes("in_stock")) return "green";
  if (v.includes("low") || v.includes("warn") || v.includes("near")) return "amber";
  if (v.includes("out") || v.includes("critical") || v.includes("expired")) return "red";
  return "green";
}

function inferTab(item: Record<string, unknown>): string {
  const cat = String(item["category"] ?? item["zone"] ?? item["area"] ?? "All SKUs");
  return cat;
}

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  return (r["data"] ?? r["list"] ?? r["items"] ?? r["inventory"] ?? []) as unknown[];
}

export function useWarehouseInventory() {
  return useQuery({
    queryKey: ["warehouse-inventory"],
    queryFn: async (): Promise<WhInventoryRow[]> => {
      try {
        const res = await api.get<unknown>("/api/v1/warehouse/inventory/items");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return extract(res).map((item: any, i) => {
          const statusLabel = String(item["status"] ?? item["stockStatus"] ?? "OK");
          return {
            id: String(item["_id"] ?? item["id"] ?? `wh-${i}`),
            tab: inferTab(item as Record<string, unknown>),
            sku: String(item["sku"] ?? item["skuCode"] ?? "—"),
            product: String(item["product"] ?? item["name"] ?? item["productName"] ?? "—"),
            batch: String(item["batch"] ?? item["batchNumber"] ?? "—"),
            expiry: item["expiryDate"]
              ? new Date(String(item["expiryDate"])).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })
              : String(item["expiry"] ?? "—"),
            available: String(item["available"] ?? item["availableQty"] ?? "0"),
            reserved: String(item["reserved"] ?? item["reservedQty"] ?? "0"),
            location: String(item["location"] ?? item["binCode"] ?? item["storageLocation"] ?? "—"),
            status: { label: statusLabel, tone: statusTone(statusLabel) },
          };
        });
      } catch {
        return [];
      }
    },
    staleTime: 60_000,
  });
}
