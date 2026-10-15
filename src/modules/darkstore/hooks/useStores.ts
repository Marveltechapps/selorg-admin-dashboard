import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import type { DarkStoreCard, StoreTeamMember } from "@/types/darkstore";
import type { Tone } from "@/types/common";

function statusTone(s?: string): Tone {
  const v = (s ?? "").toLowerCase();
  if (v.includes("active") || v.includes("open")) return "green";
  if (v.includes("risk") || v.includes("warn")) return "amber";
  if (v.includes("inactive") || v.includes("closed")) return "red";
  return "green";
}

function inventoryTone(label?: string): Tone {
  if (label === "Out of stock") return "red";
  if (label === "Low stock") return "amber";
  if (label === "No stock") return "grey";
  return "green";
}

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  return (r["data"] ?? r["list"] ?? r["stores"] ?? []) as unknown[];
}

/** Raw DarkStore record from the backend `dark_stores` collection. */
export interface DarkStoreRecord {
  _id: string;
  name: string;
  code: string;
  warehouseId?: string | null;
  location: { type: "Point"; coordinates: [number, number] }; // [lng, lat]
  address: { line1: string; line2: string; city: string; state: string; pincode: string };
  serviceRadius: number;
  isActive: boolean;
  operatingHours: { open: string; close: string };
  avgPickPackTime: number;
  contactPhone: string;
  containerStalls?: { open: number; active: number; target: number; areaCode: string | null };
  liveStats?: {
    activeOrders: number;
    picking?: number;
    packing?: number;
    delivering?: number;
    capacityPct: number | null;
    skuCount: number;
    inventory: "Healthy" | "Low stock" | "Out of stock" | "No stock";
    staff?: number;
    pickers?: number;
    pickersOnline?: number;
    deliveryBoys?: number;
    ridersOnline?: number;
    managerName?: string | null;
    team?: StoreTeamMember[];
  };
}

export interface DarkStoreInput {
  name: string;
  code: string;
  warehouseId?: string | null;
  location: { type: "Point"; coordinates: [number, number] };
  address: DarkStoreRecord["address"];
  serviceRadius: number;
  isActive: boolean;
  operatingHours: { open: string; close: string };
  avgPickPackTime: number;
  contactPhone: string;
}

const QUERY_KEY = ["darkstore-stores"] as const;

function toCard(s: DarkStoreRecord): DarkStoreCard {
  const live = s.liveStats;
  const inventoryLabel = live?.inventory ?? "No stock";
  return {
    id: s._id,
    store: s.name || s.code || "Store",
    code: s.code || "",
    city: s.address?.city || "",
    manager: live?.managerName || "—",
    hours: `${s.operatingHours?.open ?? "—"} – ${s.operatingHours?.close ?? "—"}`,
    capacityPct: live?.capacityPct ?? null,
    activeOrders: String(live?.activeOrders ?? 0),
    picking: String(live?.picking ?? 0),
    packing: String(live?.packing ?? 0),
    delivering: String(live?.delivering ?? 0),
    pickers: String(live?.pickers ?? 0),
    pickersOnline: String(live?.pickersOnline ?? 0),
    staff: String(live?.staff ?? 0),
    deliveryBoys: String(live?.deliveryBoys ?? 0),
    ridersOnline: String(live?.ridersOnline ?? 0),
    skuCount: String(live?.skuCount ?? 0),
    team: live?.team ?? [],
    inventory: { label: inventoryLabel, tone: inventoryTone(inventoryLabel) },
    status: { label: s.isActive ? "Active" : "Inactive", tone: statusTone(s.isActive ? "active" : "inactive") },
  };
}

const LIVE_QUERY = {
  staleTime: 10_000,
  refetchInterval: 15_000,
} as const;

export function useStores() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async (): Promise<DarkStoreCard[]> => {
      try {
        const res = await api.get<unknown>("/api/v1/admin/darkstores");
        const raw = extract(res) as DarkStoreRecord[];
        return raw.map(toCard);
      } catch {
        return [];
      }
    },
    ...LIVE_QUERY,
  });
}

/** Returns raw store records (with location, radius, etc.) for the editor. */
export function useStoreRecords() {
  return useQuery({
    queryKey: [...QUERY_KEY, "records"],
    queryFn: async (): Promise<DarkStoreRecord[]> => {
      const res = await api.get<unknown>("/api/v1/admin/darkstores");
      return extract(res) as DarkStoreRecord[];
    },
    ...LIVE_QUERY,
  });
}

export function useCreateStore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DarkStoreInput) => api.post<{ data: DarkStoreRecord }>("/api/v1/admin/darkstores", input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      qc.invalidateQueries({ queryKey: [...QUERY_KEY, "records"] });
    },
  });
}

export function useUpdateStore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<DarkStoreInput> }) =>
      api.put<{ data: DarkStoreRecord }>(`/api/v1/admin/darkstores/${id}`, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      qc.invalidateQueries({ queryKey: [...QUERY_KEY, "records"] });
    },
  });
}

export function useDeleteStore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<{ success: boolean }>(`/api/v1/admin/darkstores/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      qc.invalidateQueries({ queryKey: [...QUERY_KEY, "records"] });
    },
  });
}
