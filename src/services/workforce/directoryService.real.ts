import { api } from "@/lib/apiClient";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { DocItem } from "@/types/approval";
import type { DirectoryService, PickerDetail } from "./directoryService";
import { seedFor } from "./directorySeed";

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
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extract(res: unknown): any[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  return (r["data"] ?? r["list"] ?? []) as any[];
}

export const realDirectoryService: DirectoryService = {
  async list(kind: WorkerKind): Promise<WorkforcePerson[]> {
    try {
      const res = await api.get<unknown>(pathForKind(kind));
      const rows = extract(res).map((p) => mapPerson(p, kind));
      if (rows.length > 0) return rows;
    } catch { /* fall through */ }
    return seedFor(kind);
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
    };
  },

  async setStatus(kind: WorkerKind, id: string, status: { label: string; tone: string }, _tab: string): Promise<WorkforcePerson> {
    const normalized = status.label.toUpperCase().replace(/\s+/g, "_");
    const res = await api.patch<unknown>(statusPatch(kind, id), { status: normalized });
    const r = res as Record<string, unknown>;
    const data = (r["data"] ?? r) as Record<string, unknown>;
    return mapPerson(data, kind);
  },
};
