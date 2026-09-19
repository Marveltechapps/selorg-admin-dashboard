import { api } from "@/lib/apiClient";
import type { Bag } from "@/types/darkstore";
import type { BagsService } from "./bagsService";

interface RawHhdBag {
  bagId?: string;
  barcode?: string;
  orderId?: string;
  picker?: string;
  scannedCount?: number;
  totalCount?: number;
  rack?: string;
  riderName?: string;
  status?: string;
  createdAt?: string;
  [key: string]: unknown;
}

function toBagTab(status?: string): Bag["tab"] {
  const s = (status ?? "").toLowerCase();
  if (s === "racked" || s === "rack_assigned" || s === "completed" || s === "handed_off") return "Racked";
  if (s === "awaiting_rack" || s === "photo_verified" || s === "bag_scanned") return "Awaiting rack";
  if (s.includes("exception") || s.includes("wrong") || s.includes("error")) return "Exceptions";
  return "Bag queue";
}

function toBagBadge(status?: string): Bag["status"] {
  const s = (status ?? "").toLowerCase();
  if (s === "racked" || s === "rack_assigned" || s === "completed" || s === "handed_off") return { label: "Ready", tone: "green" };
  if (s === "awaiting_rack" || s === "photo_verified" || s === "bag_scanned") return { label: "Rack pending", tone: "blue" };
  if (s.includes("exception") || s.includes("wrong")) return { label: "Exception", tone: "red" };
  if (s === "picking" || s === "received") return { label: "Picking", tone: "amber" };
  return { label: "Waiting", tone: "grey" };
}

function normalizeBag(raw: RawHhdBag): Bag {
  return {
    id: String(raw.bagId ?? raw.orderId ?? ""),
    barcode: String(raw.barcode ?? raw.bagId ?? "—"),
    order: String(raw.orderId ?? "—"),
    store: "—",
    picker: String(raw.picker ?? "—"),
    scanned: Number(raw.scannedCount ?? 0),
    total: Number(raw.totalCount ?? 0),
    rack: String(raw.rack ?? "—"),
    status: toBagBadge(raw.status),
    tab: toBagTab(raw.status),
    createdAt: raw.createdAt,
  };
}

export const realBagsService: BagsService = {
  async list(date?: string): Promise<Bag[]> {
    const qs = date ? `?date=${date}` : "";
    const res = await api.get<{ data?: RawHhdBag[]; list?: RawHhdBag[] } | RawHhdBag[]>(
      `/api/v1/admin/hhd/bags${qs}`,
    );
    const raw: RawHhdBag[] = Array.isArray(res) ? res : (res.data ?? res.list ?? []);
    return raw.map(normalizeBag);
  },

  async markRacked(orderId: string, rackCode: string): Promise<Bag> {
    const res = await api.patch<{ data?: RawHhdBag } | RawHhdBag>(
      `/api/v1/admin/hhd/bags/${orderId}/rack`,
      { rackCode },
    );
    const raw: RawHhdBag = (res as { data?: RawHhdBag }).data ?? (res as RawHhdBag);
    return normalizeBag({ ...raw, orderId, rack: rackCode, status: "racked" });
  },
};
