import { api } from "@/lib/apiClient";
import type { Badge } from "@/types/common";
import type { PickingOrder, PickingStage } from "@/types/darkstore";
import type { EligiblePicker, PickingService, StartPickingResult } from "./pickingService";

interface RawPickTicket {
  status?: string;
  pickerName?: string | null;
  assignedAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  units?: number;
  scannedUnits?: number;
}

interface RawAdminOrder {
  _id?: string;
  orderNumber?: string;
  order_id?: string;
  status?: string;
  storeId?: string;
  store_id?: string;
  store_code?: string;
  pickTicket?: RawPickTicket;
  items?: Array<{ quantity?: number }>;
  createdAt?: string;
  [key: string]: unknown;
}

const PICKED_TICKET_STATUSES = new Set(["completed", "photo_verified", "rack_assigned", "handed_off"]);
const IN_PICKING_TICKET_STATUSES = new Set(["bag_scanned", "picking"]);
const SLOW_PICK_MINUTES = 20;

function minutesSince(iso?: string | null, until?: string | null): number | null {
  if (!iso) return null;
  const end = until ? new Date(until).getTime() : Date.now();
  return Math.max(0, Math.round((end - new Date(iso).getTime()) / 60000));
}

function formatDuration(mins: number | null): string {
  if (mins === null) return "—";
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function formatTime(iso?: string | null): string {
  if (!iso) return "Not started";
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function stageOf(ticket?: RawPickTicket): PickingStage {
  const s = (ticket?.status ?? "").toLowerCase();
  if (PICKED_TICKET_STATUSES.has(s)) return "Picked";
  if (IN_PICKING_TICKET_STATUSES.has(s)) return "In picking";
  return "Pending pick";
}

function badgeOf(stage: PickingStage, ticket?: RawPickTicket): Badge {
  if (stage === "Picked") return { label: "Picked", tone: "green" };
  if (stage === "In picking") return { label: "In picking", tone: "blue" };
  if (ticket?.pickerName) return { label: "Accepted", tone: "blue" };
  return { label: "Waiting for picker", tone: "amber" };
}

function normalizeToPickingOrder(raw: RawAdminOrder): PickingOrder {
  const ticket = raw.pickTicket;
  const stage = stageOf(ticket);
  const orderUnits = (raw.items ?? []).reduce((sum, i) => sum + (Number(i.quantity) || 1), 0);
  const items = ticket?.units || orderUnits;
  const picked = stage === "Pending pick" ? 0 : Math.min(items, ticket?.scannedUnits ?? 0);
  const pickMinutes = minutesSince(ticket?.startedAt, ticket?.completedAt);
  const isShort = stage === "Picked" && picked < items;
  const isSlow = stage === "In picking" && (pickMinutes ?? 0) > SLOW_PICK_MINUTES;

  return {
    id: raw.orderNumber ?? raw.order_id ?? String(raw._id ?? ""),
    store: raw.store_code || String(raw.storeId ?? raw.store_id ?? "—"),
    picker: ticket?.pickerName || "—",
    items,
    picked,
    started: formatTime(ticket?.startedAt),
    elapsed: formatDuration(pickMinutes),
    status: isShort ? { label: "Short pick", tone: "red" } : isSlow ? { label: "Slow pick", tone: "red" } : badgeOf(stage, ticket),
    stage,
    tab: isShort || isSlow ? "Exceptions" : stage === "Picked" ? "Picked" : "Picking queue",
    createdAt: raw.createdAt,
  };
}

function rows(res: { data?: RawAdminOrder[] } | RawAdminOrder[]): RawAdminOrder[] {
  return Array.isArray(res) ? res : res.data ?? [];
}

export const realPickingService: PickingService = {
  async list(date?: string): Promise<PickingOrder[]> {
    const dateParam = date ? `&date=${date}` : "";
    const statuses = ["confirmed", "getting-packed"];
    const pages = await Promise.all(
      statuses.map((s) =>
        api
          .get<{ data?: RawAdminOrder[] } | RawAdminOrder[]>(`/api/v1/admin/orders?status=${s}&limit=100${dateParam}`)
          .then(rows),
      ),
    );
    return pages.flat().map(normalizeToPickingOrder);
  },

  eligiblePickers(orderId) {
    return api.get<EligiblePicker[]>(`/api/v1/admin/hhd/picking/${encodeURIComponent(orderId)}/pickers`);
  },

  start(orderId, input) {
    return api.post<StartPickingResult>(`/api/v1/admin/hhd/picking/${encodeURIComponent(orderId)}/start`, input);
  },

  complete(orderId, input = {}) {
    return api.post<{ orderId: string; linesMarkedPicked: number }>(
      `/api/v1/admin/hhd/picking/${encodeURIComponent(orderId)}/complete`,
      input,
    );
  },
};
