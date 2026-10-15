import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import type { DsRack } from "@/types/darkstore";
import type { Tone } from "@/types/common";

export interface StagingRackRecord {
  _id: string;
  rackId: string;
  name: string;
  rackIdentifier: string;
  darkStoreId: string;
  darkStoreName: string;
  darkStoreCode: string;
  zone: string;
  bagSlots: number;
  occupiedSlots: number;
  availableSlots: number;
  status: "active" | "inactive";
  barcode: string;
  labelPrinted: boolean;
  placements?: Array<{
    rackCode: string;
    slotNumber: number;
    orderId: string;
    pickerId: string;
    picker: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface StagingRackInput {
  darkStoreId: string;
  name: string;
  zone: string;
  bagSlots: number;
  rackIdentifier: string;
}

export interface StagingRackReport {
  summary: {
    totalRacks: number;
    activeRacks: number;
    inactiveRacks: number;
    labelsPrinted: number;
    totalSlots: number;
    totalOccupied: number;
    totalAvailable: number;
    overallUtilPct: number;
  };
  byStore: Array<{ storeName: string; storeCode: string; racks: number; slots: number; occupied: number; available: number }>;
  byZone: Array<{ zone: string; racks: number; slots: number; occupied: number }>;
  racks: Array<{
    rackId: string; name: string; darkStoreName: string; zone: string;
    bagSlots: number; occupiedSlots: number; availableSlots: number;
    utilPct: number; status: string; labelPrinted: boolean; barcode: string;
  }>;
}

function tone(s: string): Tone {
  return s === "active" ? "green" : "grey";
}

function toRack(r: StagingRackRecord): DsRack {
  return {
    id: r._id,
    rackId: r.rackId,
    name: r.name,
    rackIdentifier: r.rackIdentifier,
    darkStoreId: r.darkStoreId,
    barcode: r.barcode,
    store: r.darkStoreName,
    darkStoreCode: r.darkStoreCode,
    zone: r.zone,
    capacity: r.bagSlots,
    occupied: r.occupiedSlots,
    available: r.availableSlots,
    statusRaw: r.status,
    labelPrinted: r.labelPrinted,
    placements: r.placements ?? [],
    status: { label: r.status === "active" ? "Active" : "Inactive", tone: tone(r.status) },
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function extractList(res: unknown): StagingRackRecord[] {
  if (Array.isArray(res)) return res as StagingRackRecord[];
  const r = res as Record<string, unknown>;
  const d = r["data"] ?? r["list"] ?? r["racks"] ?? [];
  return Array.isArray(d) ? (d as StagingRackRecord[]) : [];
}

export function useRacks(params?: { darkStoreId?: string; status?: string; zone?: string }) {
  return useQuery({
    queryKey: ["staging-racks", params?.darkStoreId ?? "all", params?.status ?? "", params?.zone ?? ""],
    queryFn: async (): Promise<DsRack[]> => {
      const pageSize = 500;
      const all: StagingRackRecord[] = [];
      let page = 1;
      let total = Number.POSITIVE_INFINITY;
      while (all.length < total && page <= 20) {
        const search = new URLSearchParams({ limit: String(pageSize), page: String(page) });
        if (params?.darkStoreId) search.set("darkStoreId", params.darkStoreId);
        if (params?.status) search.set("status", params.status);
        if (params?.zone) search.set("zone", params.zone);
        const res = await api.get<{ data?: StagingRackRecord[]; pagination?: { total?: number } }>(
          `/api/v1/admin/staging-racks?${search.toString()}`,
        );
        const batch = extractList(res);
        total = res?.pagination?.total ?? batch.length;
        all.push(...batch);
        if (batch.length < pageSize) break;
        page += 1;
      }
      return all.map(toRack);
    },
    staleTime: 0,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useStagingRackReport(darkStoreId?: string) {
  const qs = darkStoreId ? `?darkStoreId=${darkStoreId}` : "";
  return useQuery({
    queryKey: ["staging-racks-report", darkStoreId ?? "all"],
    queryFn: async (): Promise<StagingRackReport | null> => {
      const res = await api.get<unknown>(`/api/v1/admin/staging-racks/report${qs}`);
      if (!res) return null;
      return (res as Record<string, unknown>)["data"]
        ? (res as { data: StagingRackReport }).data
        : (res as StagingRackReport);
    },
    staleTime: 0,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
}

function invalidateRacks(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ["staging-racks"] });
  qc.invalidateQueries({ queryKey: ["staging-racks-report"] });
}

export function useCreateStagingRack() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: StagingRackInput) =>
      api.post<{ data: StagingRackRecord }>("/api/v1/admin/staging-racks", input),
    onSuccess: () => invalidateRacks(qc),
  });
}

export type StagingRackPatch = Partial<Pick<StagingRackRecord, "name" | "zone" | "bagSlots" | "status">>;

export function useUpdateStagingRack() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: StagingRackPatch }) =>
      api.put<{ data: StagingRackRecord }>(`/api/v1/admin/staging-racks/${id}`, patch),
    onSuccess: () => invalidateRacks(qc),
  });
}

export function useMarkLabelPrinted() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api.patch<{ data: StagingRackRecord }>(`/api/v1/admin/staging-racks/${id}/print-label`, {}),
    onSuccess: () => invalidateRacks(qc),
  });
}

export function useDeleteStagingRack() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<{ success: boolean }>(`/api/v1/admin/staging-racks/${id}`),
    onSuccess: () => invalidateRacks(qc),
  });
}

/** Racks 001–100 are the store's standard dispatch pool; the API recreates them, so they can't be deleted. */
export function isDispatchPoolRack(rackIdentifier: string): boolean {
  if (!/^\d{3}$/.test(rackIdentifier)) return false;
  const n = Number(rackIdentifier);
  return n >= 1 && n <= 100;
}

export function useRackStoreSummaries() {
  const { data: racks = [] } = useRacks();
  const byStore = new Map<string, DsRack[]>();
  for (const r of racks) {
    const list = byStore.get(r.store) ?? [];
    list.push(r);
    byStore.set(r.store, list);
  }
  return {
    data: Array.from(byStore.entries()).map(([store, rs]) => ({
      store,
      rackCount: `${rs.length} rack${rs.length !== 1 ? "s" : ""}`,
      zones: [...new Set(rs.map((r) => r.zone))].join(", "),
      capacity: rs.reduce((s, r) => s + r.capacity, 0),
      occupied: rs.reduce((s, r) => s + r.occupied, 0),
      available: rs.reduce((s, r) => s + r.available, 0),
      status: { label: "Active", tone: "green" as Tone },
    })),
  };
}
