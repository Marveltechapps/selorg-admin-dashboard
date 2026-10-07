import { api } from "@/lib/apiClient";
import type { Bag } from "@/types/darkstore";
import type { BagsService } from "./bagsService";

interface RawHhdBag {
  bagId?: string;
  barcode?: string;
  orderId?: string;
  store?: string;
  picker?: string;
  pickerId?: string;
  scannedCount?: number;
  totalCount?: number;
  rack?: string;
  riderId?: string;
  riderName?: string;
  status?: string;
  createdAt?: string;
  [key: string]: unknown;
}

function toBagTab(status?: string): Bag["tab"] | null {
  const s = (status ?? "").toLowerCase();
  if (s === "rider_picked" || s === "handed_off") return "Rider picked";
  if (s === "exception" || s.includes("exception") || s.includes("wrong") || s.includes("error")) return "Exceptions";
  if (s === "racked" || s === "rack_assigned") return "Racked";
  return null;
}

function toBagBadge(status?: string, tab?: Bag["tab"] | null): Bag["status"] {
  if (tab === "Rider picked") return { label: "Picked", tone: "green" };
  if (tab === "Racked") return { label: "Occupied", tone: "blue" };
  if (tab === "Exceptions") return { label: "Exception", tone: "red" };
  const s = (status ?? "").toLowerCase();
  if (s === "picking" || s === "received") return { label: "Picking", tone: "amber" };
  return { label: "Waiting", tone: "grey" };
}

function normalizeBag(raw: RawHhdBag): Bag | null {
  const tab = toBagTab(raw.status);
  if (!tab) return null;
  return {
    id: String(raw.bagId ?? raw.orderId ?? ""),
    barcode: String(raw.barcode ?? raw.bagId ?? "—"),
    order: String(raw.orderId ?? "—"),
    store: String(raw.store ?? "—"),
    picker: String(raw.picker ?? "—"),
    pickerId: String(raw.pickerId ?? "—"),
    riderId: String(raw.riderId ?? "—"),
    riderName: String(raw.riderName ?? "—"),
    scanned: Number(raw.scannedCount ?? 0),
    total: Number(raw.totalCount ?? 0),
    rack: String(raw.rack ?? "—"),
    status: toBagBadge(raw.status, tab),
    tab,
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
    return raw.map(normalizeBag).filter((bag): bag is Bag => bag !== null);
  },

  async markRacked(orderId: string, rackCode: string): Promise<Bag> {
    const res = await api.patch<{ data?: RawHhdBag } | RawHhdBag>(
      `/api/v1/admin/hhd/bags/${orderId}/rack`,
      { rackCode },
    );
    const raw: RawHhdBag = (res as { data?: RawHhdBag }).data ?? (res as RawHhdBag);
    return (
      normalizeBag({ ...raw, orderId, rack: rackCode, status: "racked" }) ?? {
        id: orderId,
        barcode: orderId,
        order: orderId,
        store: "—",
        picker: "—",
        pickerId: "—",
        riderId: "—",
        riderName: "—",
        scanned: 0,
        total: 0,
        rack: rackCode,
        status: { label: "Occupied", tone: "blue" },
        tab: "Racked",
      }
    );
  },

  handOver(orderId, input = {}) {
    return api.post<{ orderId: string; rack: string }>(
      `/api/v1/admin/hhd/bags/${encodeURIComponent(orderId)}/handover`,
      input,
    );
  },
};
