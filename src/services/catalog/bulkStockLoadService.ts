import { api } from "@/lib/apiClient";
import type { BulkStockLoadBody, BulkStockSelection } from "@/modules/catalog/lib/bulkStockLoad";

export interface BulkStockSample {
  productId: string;
  productName: string;
  sku: string;
  storeId: string;
  storeName: string;
  previous: number;
  next: number;
  reserved: number;
  skippedReason?: string;
}

export interface BulkStockPreview {
  mode: "add" | "set";
  quantity: number;
  productCount: number;
  storeCount: number;
  pairCount: number;
  previousStockTotal: number;
  newStockTotal: number;
  totalQuantity: number;
  appliedPairs: number;
  skippedPairs: number;
  skipped: { reserved: number; overflow: number };
  stores: { id: string; name: string; code: string; isActive: boolean }[];
  sample: BulkStockSample[];
}

export interface BulkStockFailure {
  storeId: string;
  productId: string;
  reason: string;
}

export interface BulkStockJob {
  jobId: string;
  status: "running" | "completed" | "failed";
  mode: "add" | "set";
  quantity: number;
  productCount: number;
  storeCount: number;
  pairCount: number;
  processed: number;
  succeeded: number;
  failed: number;
  percent: number;
  previousStockTotal: number;
  newStockTotal: number;
  failures: BulkStockFailure[];
  error: string;
}

const BASE = "/api/v1/admin/store-warehouse/inventories/bulk-load";

export const bulkStockLoadService = {
  preview(body: BulkStockSelection): Promise<BulkStockPreview> {
    return api.post<BulkStockPreview>(`${BASE}/preview`, body);
  },
  start(body: BulkStockLoadBody): Promise<BulkStockJob> {
    return api.post<BulkStockJob>(BASE, body);
  },
  job(jobId: string): Promise<BulkStockJob> {
    return api.get<BulkStockJob>(`${BASE}/${jobId}`);
  },
};
