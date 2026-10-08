import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export type GoodsReceiptStatus = "expected" | "receiving" | "completed" | "rejected" | "cancelled";

export interface GoodsReceiptLine {
  productId: string;
  sku: string;
  name: string;
  expectedQty: number;
  receivedQty: number | null;
  acceptedQty: number | null;
  rejectedQty: number | null;
  unitCost?: number;
  batchNo?: string;
  expiryDate?: string;
}

export interface GoodsReceiptTotals {
  lines: number;
  counted: number;
  expected: number;
  received: number;
  accepted: number;
  rejected: number;
  shortfall: number;
}

export interface GoodsReceipt {
  _id: string;
  grnNumber: string;
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  supplierName: string;
  invoiceNumber: string;
  poNumber?: string;
  expectedDate?: string;
  notes?: string;
  status: GoodsReceiptStatus;
  lines: GoodsReceiptLine[];
  totals: GoodsReceiptTotals;
  createdBy: string;
  receivingStartedBy?: string;
  completedBy?: string;
  completedAt?: string;
  rejectedBy?: string;
  rejectReason?: string;
  createdAt: string;
}

export interface GoodsReceiptList {
  items: GoodsReceipt[];
  total: number;
  kpis: { expected: number; receiving: number; completedToday: number; unitsReceivedToday: number; rejected: number };
}

export interface CreateGoodsReceiptInput {
  warehouseId: string;
  supplierName: string;
  invoiceNumber: string;
  poNumber?: string;
  expectedDate?: string;
  notes?: string;
  lines: Array<{ productId: string; expectedQty: number; unitCost?: number }>;
}

export interface ReceiptLineCount {
  productId: string;
  receivedQty: number;
  rejectedQty: number;
  batchNo?: string;
}

const BASE = "/api/v1/admin/goods-receipts";
const KEY = ["goods-receipts"] as const;

function grnPath(grn: string, suffix = "") {
  return `${BASE}/${encodeURIComponent(grn)}${suffix}`;
}

function normalizeReceipt(r: GoodsReceipt): GoodsReceipt {
  return {
    ...r,
    lines: (r.lines ?? []).map((l) => ({ ...l, productId: String(l.productId ?? "") })),
  };
}

export function useGoodsReceipts(params: { warehouseId?: string; status?: GoodsReceiptStatus }) {
  return useQuery({
    queryKey: [...KEY, params.warehouseId ?? "", params.status ?? ""],
    queryFn: async () => {
      const data = await api.get<GoodsReceiptList>(BASE, { warehouseId: params.warehouseId || undefined, status: params.status, limit: 100 });
      return { ...data, items: (data.items ?? []).map(normalizeReceipt) };
    },
    staleTime: 0,
    refetchInterval: 10_000,
    refetchOnWindowFocus: true,
  });
}

function useReceiptMutation<TVars>(fn: (vars: TVars) => Promise<GoodsReceipt>, touchesStock = false) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: TVars) => normalizeReceipt(await fn(vars)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      if (touchesStock) {
        qc.invalidateQueries({ queryKey: ["wh-inventory"] });
        qc.invalidateQueries({ queryKey: ["warehouse-inventory"] });
      }
    },
  });
}

export function useCreateGoodsReceipt() {
  return useReceiptMutation((input: CreateGoodsReceiptInput) => api.post<GoodsReceipt>(BASE, input));
}

export function useStartReceiving() {
  return useReceiptMutation((grn: string) => api.post<GoodsReceipt>(grnPath(grn, "/start"), {}));
}

export function useRecordReceiptLines() {
  return useReceiptMutation(({ grn, lines }: { grn: string; lines: ReceiptLineCount[] }) =>
    api.put<GoodsReceipt>(grnPath(grn, "/lines"), { lines }),
  );
}

export function useCompleteReceipt() {
  return useReceiptMutation((grn: string) => api.post<GoodsReceipt>(grnPath(grn, "/complete"), {}), true);
}

export function useRejectReceipt() {
  return useReceiptMutation(({ grn, reason }: { grn: string; reason: string }) =>
    api.post<GoodsReceipt>(grnPath(grn, "/reject"), { reason }),
  );
}
