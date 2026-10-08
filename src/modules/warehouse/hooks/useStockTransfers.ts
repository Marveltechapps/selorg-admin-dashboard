import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export type StockTransferStatus = "pending" | "approved" | "rejected" | "dispatched" | "received" | "cancelled";
export type StockTransferPriority = "normal" | "urgent";

export interface StockTransferLine {
  productId: string;
  sku: string;
  name: string;
  qty: number;
  receivedQty?: number;
}

export interface StockTransfer {
  _id: string;
  transferId: string;
  fromWarehouseId: string;
  fromCode: string;
  fromName: string;
  toWarehouseId: string;
  toCode: string;
  toName: string;
  priority: StockTransferPriority;
  reason: string;
  status: StockTransferStatus;
  lines: StockTransferLine[];
  requestedBy: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectReason?: string;
  dispatchedBy?: string;
  dispatchedAt?: string;
  vehicleNo?: string;
  receivedBy?: string;
  receivedAt?: string;
  cancelledBy?: string;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockTransferKpis {
  pending: number;
  urgent: number;
  approvedToday: number;
  rejectedToday: number;
  inTransit: number;
}

export interface StockTransferList {
  items: StockTransfer[];
  total: number;
  page: number;
  limit: number;
  kpis: StockTransferKpis;
}

export interface CreateStockTransferInput {
  fromWarehouseId: string;
  toWarehouseId: string;
  priority: StockTransferPriority;
  reason: string;
  lines: Array<{ productId: string; qty: number }>;
}

export interface WarehouseStockRow {
  productId: string;
  quantity: number;
  reservedQty: number;
  name: string;
  sku: string;
}

const BASE = "/api/v1/admin/stock-transfers";
const KEY = ["stock-transfers"] as const;

export function useStockTransfers(params: { warehouseId?: string; status?: StockTransferStatus; live?: boolean; page?: number }) {
  const search = new URLSearchParams();
  if (params.warehouseId) search.set("warehouseId", params.warehouseId);
  if (params.status) search.set("status", params.status);
  if (params.live) search.set("live", "true");
  search.set("page", String(params.page ?? 1));
  search.set("limit", "20");
  const qs = search.toString();
  return useQuery({
    queryKey: [...KEY, qs],
    queryFn: () => api.get<StockTransferList>(`${BASE}?${qs}`),
    staleTime: 0,
    refetchInterval: 10_000,
    refetchOnWindowFocus: true,
  });
}

/** Sellable stock at one warehouse, for the transfer line picker. */
export function useWarehouseStock(warehouseId: string) {
  return useQuery({
    queryKey: ["wh-inventory", warehouseId, "transfer-picker"],
    queryFn: async (): Promise<WarehouseStockRow[]> => {
      const res = await api.get<{
        items: Array<{ productId: string; quantity?: number; reservedQty?: number; product?: { name?: string; sku?: string } | null }>;
      }>(`/api/v1/admin/store-warehouse/warehouse-inventory?warehouseId=${warehouseId}&limit=200`);
      return res.items
        .filter((i) => i.product)
        .map((i) => ({
          productId: String(i.productId),
          quantity: i.quantity ?? 0,
          reservedQty: i.reservedQty ?? 0,
          name: i.product?.name ?? "",
          sku: i.product?.sku ?? "",
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
    },
    enabled: !!warehouseId,
    staleTime: 0,
    refetchInterval: 10_000,
    refetchOnWindowFocus: true,
  });
}

function useTransferMutation<TVars>(fn: (vars: TVars) => Promise<StockTransfer>, touchesStock = false) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      if (touchesStock) {
        qc.invalidateQueries({ queryKey: ["wh-inventory"] });
        qc.invalidateQueries({ queryKey: ["warehouse-inventory"] });
      }
    },
  });
}

export function useCreateStockTransfer() {
  return useTransferMutation((input: CreateStockTransferInput) => api.post<StockTransfer>(BASE, input));
}

export function useApproveStockTransfer() {
  return useTransferMutation((transferId: string) => api.post<StockTransfer>(`${BASE}/${transferId}/approve`, {}));
}

export function useRejectStockTransfer() {
  return useTransferMutation(({ transferId, reason }: { transferId: string; reason: string }) =>
    api.post<StockTransfer>(`${BASE}/${transferId}/reject`, { reason }),
  );
}

export function useCancelStockTransfer() {
  return useTransferMutation(({ transferId, reason }: { transferId: string; reason: string }) =>
    api.post<StockTransfer>(`${BASE}/${transferId}/cancel`, { reason }),
  );
}

export function useDispatchStockTransfer() {
  return useTransferMutation(
    ({ transferId, vehicleNo }: { transferId: string; vehicleNo: string }) =>
      api.post<StockTransfer>(`${BASE}/${transferId}/dispatch`, { vehicleNo }),
    true,
  );
}

export function useReceiveStockTransfer() {
  return useTransferMutation(
    ({ transferId, lines }: { transferId: string; lines: Array<{ productId: string; receivedQty: number }> }) =>
      api.post<StockTransfer>(`${BASE}/${transferId}/receive`, { lines }),
    true,
  );
}
