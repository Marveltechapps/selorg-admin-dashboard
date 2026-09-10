import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import type { DsRack, DsRackStoreSummary } from "@/types/darkstore";
import type { Tone } from "@/types/common";

function tone(s?: string): Tone {
  const v = (s ?? "").toLowerCase();
  if (v.includes("active") || v.includes("ok")) return "green";
  if (v.includes("full") || v.includes("near") || v.includes("capacity")) return "amber";
  if (v.includes("inactive") || v.includes("off")) return "grey";
  return "green";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toRack(r: any, i: number): DsRack {
  const cap = Number(r["capacity"] ?? r["slots"] ?? r["totalSlots"] ?? 0);
  const occ = Number(r["occupied"] ?? r["usedSlots"] ?? r["used"] ?? 0);
  return {
    id: String(r["id"] ?? r["_id"] ?? r["shelfId"] ?? `RACK-${i}`),
    barcode: String(r["barcode"] ?? r["code"] ?? "—"),
    store: String(r["store"] ?? r["darkStore"] ?? r["storeId"] ?? "—"),
    zone: String(r["zone"] ?? r["area"] ?? "—"),
    capacity: cap,
    occupied: occ,
    available: cap - occ,
    status: { label: r["status"] ?? "Active", tone: tone(r["status"]) },
  };
}

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  return (r["data"] ?? r["list"] ?? r["shelves"] ?? r["racks"] ?? []) as unknown[];
}

export function useRacks() {
  return useQuery({
    queryKey: ["darkstore-racks"],
    queryFn: async (): Promise<DsRack[]> => {
      try {
        const res = await api.get<unknown>("/api/v1/darkstore/inventory/shelves");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return extract(res).map((r: any, i) => toRack(r, i));
      } catch {
        return [];
      }
    },
    staleTime: 60_000,
  });
}

export function useRackStoreSummaries() {
  return useQuery({
    queryKey: ["darkstore-rack-store-summaries"],
    queryFn: async (): Promise<DsRackStoreSummary[]> => {
      try {
        const res = await api.get<unknown>("/api/v1/darkstore/inventory/shelves");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const racks: DsRack[] = extract(res).map((r: any, i) => toRack(r, i));
        // Group by store
        const byStore = new Map<string, DsRack[]>();
        for (const r of racks) {
          const list = byStore.get(r.store) ?? [];
          list.push(r);
          byStore.set(r.store, list);
        }
        return Array.from(byStore.entries()).map(([store, racks]) => ({
          store,
          rackCount: `${racks.length} racks`,
          zones: [...new Set(racks.map((r) => r.zone))].join(", "),
          capacity: racks.reduce((s, r) => s + r.capacity, 0),
          occupied: racks.reduce((s, r) => s + r.occupied, 0),
          available: racks.reduce((s, r) => s + r.available, 0),
          status: { label: "Active", tone: "green" as Tone },
        }));
      } catch {
        return [];
      }
    },
    staleTime: 60_000,
  });
}
