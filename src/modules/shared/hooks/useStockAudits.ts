import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export type StockAuditStatus = "in_progress" | "submitted" | "cancelled";

export interface StockAuditItem {
  inventoryId: string;
  productId: string;
  name: string;
  sku: string;
  systemQty: number;
  countedQty: number | null;
  finalQty?: number;
}

export interface StockAuditSummary {
  skus: number;
  counted: number;
  discrepancies: number;
  netVariance: number;
}

export interface StockAudit {
  _id: string;
  auditId: string;
  locationId: string;
  locationCode: string;
  locationName: string;
  scope: "full" | "selected";
  notes?: string;
  status: StockAuditStatus;
  items: StockAuditItem[];
  summary: StockAuditSummary;
  startedBy: string;
  submittedBy?: string;
  submittedAt?: string;
  cancelledBy?: string;
  cancelReason?: string;
  shortfalls?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StockAuditKpis {
  inProgress: number;
  submittedThisMonth: number;
  skusAudited: number;
  discrepancies: number;
  accuracyPct: number | null;
}

export interface StockAuditList {
  items: StockAudit[];
  total: number;
  page: number;
  limit: number;
  kpis: StockAuditKpis;
}

/** Where audits live and which stock caches a submitted audit invalidates. */
export interface StockAuditTarget {
  base: string;
  key: string;
  locationParam: "darkStoreId" | "warehouseId";
  stockKeys: string[];
}

export const STORE_AUDIT_TARGET: StockAuditTarget = {
  base: "/api/v1/admin/store-audits",
  key: "store-audits",
  locationParam: "darkStoreId",
  stockKeys: ["ds-inventory"],
};

export const WAREHOUSE_AUDIT_TARGET: StockAuditTarget = {
  base: "/api/v1/admin/warehouse-audits",
  key: "warehouse-audits",
  locationParam: "warehouseId",
  stockKeys: ["wh-inventory", "warehouse-inventory"],
};

type RawAudit = Omit<StockAudit, "locationId" | "locationCode" | "locationName"> & {
  darkStoreId?: string;
  storeCode?: string;
  storeName?: string;
  warehouseId?: string;
  warehouseCode?: string;
  warehouseName?: string;
};

function toAudit(raw: RawAudit): StockAudit {
  return {
    ...raw,
    locationId: String(raw.darkStoreId ?? raw.warehouseId ?? ""),
    locationCode: raw.storeCode ?? raw.warehouseCode ?? "",
    locationName: raw.storeName ?? raw.warehouseName ?? "",
  };
}

export function useStockAudits(target: StockAuditTarget, params: { locationId?: string; status?: StockAuditStatus; page?: number }) {
  const search = new URLSearchParams();
  if (params.locationId) search.set(target.locationParam, params.locationId);
  if (params.status) search.set("status", params.status);
  search.set("page", String(params.page ?? 1));
  search.set("limit", "20");
  const qs = search.toString();
  return useQuery({
    queryKey: [target.key, qs],
    queryFn: async (): Promise<StockAuditList> => {
      const res = await api.get<Omit<StockAuditList, "items"> & { items: RawAudit[] }>(`${target.base}?${qs}`);
      return { ...res, items: res.items.map(toAudit) };
    },
    staleTime: target.key === "warehouse-audits" ? 0 : 15_000,
    refetchInterval: target.key === "warehouse-audits" ? 10_000 : false,
    refetchOnWindowFocus: target.key === "warehouse-audits",
  });
}

export function useStockAudit(target: StockAuditTarget, auditId: string | null) {
  return useQuery({
    queryKey: [target.key, "detail", auditId],
    queryFn: async () => toAudit(await api.get<RawAudit>(`${target.base}/${auditId}`)),
    enabled: !!auditId,
    staleTime: target.key === "warehouse-audits" ? 0 : 15_000,
    refetchOnWindowFocus: target.key === "warehouse-audits",
  });
}

function useAuditMutation<TVars>(target: StockAuditTarget, fn: (vars: TVars) => Promise<unknown>, touchesStock = false) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: TVars) => toAudit((await fn(vars)) as RawAudit),
    onSuccess: (audit) => {
      qc.setQueryData([target.key, "detail", audit.auditId], audit);
      qc.invalidateQueries({ queryKey: [target.key] });
      if (touchesStock) target.stockKeys.forEach((key) => qc.invalidateQueries({ queryKey: [key] }));
    },
  });
}

export function useStartStockAudit(target: StockAuditTarget) {
  return useAuditMutation(target, ({ locationId, notes }: { locationId: string; notes?: string }) =>
    api.post<unknown>(target.base, { [target.locationParam]: locationId, notes, scope: "full" }),
  );
}

export function useSaveStockAuditCounts(target: StockAuditTarget) {
  return useAuditMutation(target, ({ auditId, items }: { auditId: string; items: Array<{ productId: string; countedQty: number | null }> }) =>
    api.put<unknown>(`${target.base}/${auditId}/counts`, { items }),
  );
}

export function useSubmitStockAudit(target: StockAuditTarget) {
  return useAuditMutation(target, (auditId: string) => api.post<unknown>(`${target.base}/${auditId}/submit`, {}), true);
}

export function useCancelStockAudit(target: StockAuditTarget) {
  return useAuditMutation(target, ({ auditId, reason }: { auditId: string; reason: string }) =>
    api.post<unknown>(`${target.base}/${auditId}/cancel`, { reason }),
  );
}
