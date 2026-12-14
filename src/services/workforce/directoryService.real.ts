import { api } from "@/lib/apiClient";
import type { WorkforcePerson, WorkerHubChange, WorkerKind } from "@/types/workforce";
import type { DocItem } from "@/types/approval";
import type {
  DirectoryService, HhdOperatorOption, PickerActivity, PickerDetail, RiderOrderRecord, RiderSessionRecord, RiderTrackPoint,
} from "./directoryService";

function readHubChange(p: Record<string, unknown>): WorkerHubChange | null {
  const raw = p["hubChange"];
  if (!raw || typeof raw !== "object") return null;
  const hub = raw as WorkerHubChange;
  if (!hub.request && !hub.notice) return null;
  return hub;
}

function pathForKind(kind: WorkerKind): string {
  return kind === "rider" ? "/api/v1/admin/riders" : "/api/v1/admin/picker/pickers";
}

function statusPatch(kind: WorkerKind, id: string): string {
  return kind === "rider"
    ? `/api/v1/admin/riders/${id}/status`
    : `/api/v1/admin/picker/pickers/${id}/status`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPerson(p: any, kind: WorkerKind): WorkforcePerson {
  // If the backend already shaped the record (has .location / .status.label), use it directly.
  const isPreMapped = p.location !== undefined && p.status && typeof p.status === "object" && "label" in p.status;

  if (isPreMapped) {
    return {
      id: String(p.id || p._id),
      uniqueId: typeof p.uniqueId === "string" ? p.uniqueId : undefined,
      kind: (p.kind as WorkerKind) || kind,
      name: p.name || "Unknown",
      locationLabel: p.locationLabel || (kind === "picker" ? "Dark store" : "Zone"),
      location: typeof p.location === "string" ? p.location : String(p.location || "—"),
      contactLabel: p.contactLabel || "Phone",
      contact: typeof p.contact === "string" ? p.contact : "—",
      vehicle: typeof p.vehicle === "string" ? p.vehicle : undefined,
      stats: Array.isArray(p.stats) ? p.stats : [],
      status: { label: String(p.status.label || "—"), tone: p.status.tone || "grey" },
      tab: typeof p.tab === "string" ? p.tab : "Available",
      isOnline: Boolean(p.isOnline),
      onlineSince: typeof p.onlineSince === "string" ? p.onlineSince : null,
      shiftName: typeof p.shiftName === "string" ? p.shiftName : "",
      shiftTime: typeof p.shiftTime === "string" ? p.shiftTime : "",
      onBreak: Boolean(p.onBreak),
      breakStartedAt: typeof p.breakStartedAt === "string" ? p.breakStartedAt : null,
      breakSecondsClosed: Number(p.breakSecondsClosed) || 0,
      breakAllowanceSeconds: Number(p.breakAllowanceSeconds) || 0,
      hubChange: readHubChange(p),
    };
  }

  // Raw PickerUser document fallback
  const statusStr = String(p.status || "PENDING").toUpperCase();
  const isOnline = Boolean(p.isOnline);
  const tone =
    statusStr === "ACTIVE" ? "green" as const
    : statusStr === "SUSPENDED" || statusStr === "BLOCKED" || statusStr === "REJECTED" ? "red" as const
    : statusStr === "PENDING" ? "amber" as const
    : "grey" as const;

  const tab =
    statusStr === "SUSPENDED" || statusStr === "BLOCKED" ? "Suspended"
    : statusStr === "PENDING" ? "Under review"
    : statusStr === "INACTIVE" ? "Offline"
    : statusStr === "ACTIVE"
      ? (isOnline ? (kind === "picker" ? "Picking now" : "On delivery") : "Available")
      : "Available";

  const rated = (p.onTimeDeliveries || 0) + (p.lateDeliveries || 0);
  const onTimePct = rated === 0 ? "—" : `${Math.round(((p.onTimeDeliveries || 0) / rated) * 100)}%`;
  const rating =
    (p.ratingCount || 0) >= 5
      ? `${(Math.round((p.ratingSum / p.ratingCount) * 10) / 10).toFixed(1)} ★`
      : "—";

  return {
    id: String(p._id || p.id),
    uniqueId: typeof p.uniqueId === "string" ? p.uniqueId : undefined,
    kind,
    name: p.name || "Unknown",
    locationLabel: kind === "picker" ? "Dark store" : "Zone",
    location: typeof p.currentLocationId === "string" ? p.currentLocationId : "—",
    contactLabel: "Phone",
    contact: p.phoneIsPlaceholder ? "—" : (p.phone || "—"),
    vehicle: p.vehicleRegistrationNumber
      ? `${p.vehicleType || "bike"} · ${p.vehicleRegistrationNumber}`
      : p.vehicleType || undefined,
    stats: kind === "picker"
      ? [
          { label: "Orders", value: String(p.totalTrips || 0) },
          { label: "On-time", value: onTimePct },
          { label: "Rating", value: rating },
        ]
      : [
          { label: "Deliveries", value: String(p.totalTrips || 0) },
          { label: "On-time", value: onTimePct },
          { label: "Rating", value: rating },
        ],
    status: { label: statusStr, tone },
    tab,
    isOnline,
    onlineSince: isOnline && p.onlineSince ? new Date(p.onlineSince).toISOString() : null,
    shiftName: typeof p.shiftName === "string" ? p.shiftName : "",
    shiftTime: typeof p.shiftTime === "string" ? p.shiftTime : "",
  };
}

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  const inner = r["data"] ?? r["list"] ?? [];
  return Array.isArray(inner) ? inner : [];
}

export const realDirectoryService: DirectoryService = {
  async list(kind: WorkerKind): Promise<WorkforcePerson[]> {
    const res = await api.get<unknown>(pathForKind(kind));
    return extract(res)
      .map((p) => mapPerson(p, kind))
      .filter((person) => person.kind === kind);
  },

  async getById(kind: WorkerKind, id: string): Promise<PickerDetail> {
    const path = kind === "rider" ? `/api/v1/admin/riders/${id}` : `/api/v1/admin/picker/pickers/${id}`;
    const res = await api.get<unknown>(path);
    const r = res as Record<string, unknown>;
    const data = (r["data"] ?? r) as Record<string, unknown>;
    const base = mapPerson(data, kind);
    return {
      ...base,
      faceImageUrl: (data["faceImageUrl"] as string | null) ?? null,
      faceVerificationStatus: (data["faceVerificationStatus"] as string) ?? "pending",
      documents: (data["documents"] as DocItem[]) ?? [],
      tracking: Array.isArray(data["tracking"]) ? (data["tracking"] as RiderTrackPoint[]) : [],
      orders: Array.isArray(data["orders"]) ? (data["orders"] as RiderOrderRecord[]) : [],
      sessions: Array.isArray(data["sessions"]) ? (data["sessions"] as RiderSessionRecord[]) : [],
      hhdUserId: (data["hhdUserId"] as string | null) ?? null,
      hhdLink: (data["hhdLink"] as PickerDetail["hhdLink"]) ?? null,
    };
  },

  async getActivity(id: string, month?: string): Promise<PickerActivity> {
    return api.get<PickerActivity>(`/api/v1/admin/picker/pickers/${id}/activity`, { month });
  },

  async listHhdOperators(forPickerId: string, q?: string): Promise<HhdOperatorOption[]> {
    const rows = await api.get<HhdOperatorOption[]>("/api/v1/admin/picker/hhd-operators", {
      forPickerId,
      ...(q ? { q } : {}),
    });
    return Array.isArray(rows) ? rows : [];
  },

  async linkHhd(pickerId: string, hhdUserId: string): Promise<{ pickerId: string; hhdUserId: string }> {
    return api.post(`/api/v1/admin/picker/pickers/${encodeURIComponent(pickerId)}/link-hhd`, { hhdUserId });
  },

  async listHubs() {
    const rows = await api.get<Array<{ id: string; name: string; address: string | null }>>("/api/v1/admin/picker/hubs");
    return Array.isArray(rows) ? rows : [];
  },

  async setHub(kind: WorkerKind, id: string, hubId: string): Promise<void> {
    const path = kind === "rider"
      ? `/api/v1/admin/riders/${encodeURIComponent(id)}/hub`
      : `/api/v1/admin/picker/pickers/${encodeURIComponent(id)}/hub`;
    await api.patch(path, { hubId });
  },

  async decideHubChange(kind: WorkerKind, id: string, decision: "approve" | "reject", note?: string): Promise<void> {
    const path = kind === "rider"
      ? `/api/v1/admin/riders/${encodeURIComponent(id)}/hub-change`
      : `/api/v1/admin/picker/pickers/${encodeURIComponent(id)}/hub-change`;
    await api.post(path, { decision, note });
  },

  async unlinkHhd(pickerId: string): Promise<{ pickerId: string; hhdUserId: null }> {
    return api.delete(`/api/v1/admin/picker/pickers/${encodeURIComponent(pickerId)}/link-hhd`);
  },

  async setStatus(kind: WorkerKind, id: string, status: { label: string; tone: string }, _tab: string, note?: string): Promise<WorkforcePerson> {
    const normalized = status.label.toUpperCase().replace(/\s+/g, "_");
    const res = await api.patch<unknown>(statusPatch(kind, id), { status: normalized, ...(note ? { note } : {}) });
    const r = res as Record<string, unknown>;
    const data = (r["data"] ?? r) as Record<string, unknown>;
    return mapPerson(data, kind);
  },
};
