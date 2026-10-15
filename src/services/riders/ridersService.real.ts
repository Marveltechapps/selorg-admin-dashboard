import { api } from "@/lib/apiClient";
import type { LiveRider, RiderDirectoryEntry } from "@/types/rider";
import type { Tone } from "@/types/common";
import type { RidersService, RiderStats, RiderPerformanceRow, RiderEarningsRow, RiderIncidentRow, UnassignedOrder, AssignOrderResult } from "./ridersService";

function tone(status?: string): Tone {
  const s = (status ?? "").toLowerCase();
  if (s.includes("deliver") || s.includes("online") || s.includes("active")) return "blue";
  if (s.includes("delay") || s.includes("suspend") || s.includes("inactive") || s.includes("offline")) return "red";
  if (s.includes("complet") || s.includes("approved")) return "green";
  if (s.includes("break") || s.includes("pending") || s.includes("review") || s.includes("available")) return "amber";
  return "grey";
}

function badge(label: string) {
  return { label, tone: tone(label) };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extract<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  const r = res as Record<string, unknown>;
  return ((r["data"] ?? r["list"] ?? r["riders"] ?? []) as T[]);
}

export const realRidersService: RidersService = {
  async listLive(): Promise<LiveRider[]> {
    try {
      const res = await api.get<unknown>("/api/v1/rider/dispatch/map/riders");
      // Response is { riders: [...], statusCounts: {...} } — use riders array
      const raw = res as Record<string, unknown>;
      const rows: Record<string, unknown>[] = Array.isArray(raw["riders"])
        ? (raw["riders"] as Record<string, unknown>[])
        : extract<Record<string, unknown>>(res);
      return rows.map((r, i) => {
        const loc = r["location"] as { lat?: number; lng?: number } | null | undefined;
        const lat = loc?.lat ?? (typeof r["lat"] === "number" ? r["lat"] : null);
        const lng = loc?.lng ?? (typeof r["lng"] === "number" ? r["lng"] : null);
        return {
          id: String(r["_id"] ?? r["id"] ?? i),
          name: String(r["name"] ?? r["fullName"] ?? "Rider"),
          hub: String(r["hub"] ?? r["darkStore"] ?? r["assignedStore"] ?? "—"),
          currentOrder: String(r["currentOrder"] ?? r["activeOrder"] ?? r["activeOrderId"] ?? "—"),
          zone: String(r["zone"] ?? "—"),
          eta: String(r["eta"] ?? "—"),
          vehicle: String(r["vehicle"] ?? r["vehicleType"] ?? "—"),
          rating: String(r["rating"] ?? "—"),
          phone: String(r["phone"] ?? "—"),
          onBreak: r["onBreak"] === true || String(r["status"] ?? "").toLowerCase() === "on break",
          lat,
          lng,
          status: badge(String(r["status"] ?? "Online")),
          appRider: r["source"] === "app",
          x: 16 + (i % 4) * 20,
          y: 24 + Math.floor(i / 4) * 18,
        };
      });
    } catch {
      return [];
    }
  },

  async listDirectory(): Promise<RiderDirectoryEntry[]> {
    try {
      const res = await api.get<unknown>("/api/v1/admin/riders");
      return extract<Record<string, unknown>>(res).map((r) => {
        const stats = (r["stats"] as Array<{ label: string; value: string }> | undefined) ?? [];
        const stat = (label: string) => stats.find((s) => s.label === label)?.value;
        const status = r["status"];
        const statusBadge = status && typeof status === "object" && "label" in (status as object)
          ? { label: String((status as { label: string }).label), tone: ((status as { tone?: Tone }).tone ?? "grey") as Tone }
          : badge(String(status ?? r["tab"] ?? "—"));
        return {
          name: String(r["name"] ?? r["fullName"] ?? "Rider"),
          hub: String(r["location"] ?? r["hub"] ?? r["darkStore"] ?? "—"),
          phone: String(r["contact"] ?? r["phone"] ?? r["mobile"] ?? "—"),
          zone: String(r["location"] ?? r["zone"] ?? "—"),
          kyc: String(r["tab"] ?? r["kycStatus"] ?? "—"),
          vehicle: String(r["vehicle"] ?? r["vehicleType"] ?? "—"),
          rating: String(stat("Rating") ?? r["rating"] ?? "—"),
          status: statusBadge,
        };
      });
    } catch {
      return [];
    }
  },

  async getStats(): Promise<RiderStats> {
    try {
      const res = await api.get<Record<string, unknown>>("/api/v1/rider/fleet/summary");
      const d = (res as Record<string, unknown>)["data"] ?? res;
      const r = d as Record<string, unknown>;
      return {
        online: Number(r["online"] ?? r["onlineRiders"] ?? 0),
        onDelivery: Number(r["onDelivery"] ?? r["activeDeliveries"] ?? 0),
        available: Number(r["available"] ?? r["availableRiders"] ?? 0),
        delayed: Number(r["delayed"] ?? r["delayedDeliveries"] ?? 0),
        unassignedOrders: Number(r["unassignedOrders"] ?? 0),
        onTimePercent: String(r["onTimePercent"] ?? r["onTimeRate"] ?? "—"),
      };
    } catch {
      return { online: 0, onDelivery: 0, available: 0, delayed: 0, unassignedOrders: 0, onTimePercent: "—" };
    }
  },

  async getPerformance(): Promise<RiderPerformanceRow[]> {
    try {
      const res = await api.get<unknown>("/api/v1/admin/riders");
      return extract<Record<string, unknown>>(res).map((r) => {
        const stats = (r["stats"] as Array<{ label: string; value: string }> | undefined) ?? [];
        const stat = (label: string) => stats.find((s) => s.label === label)?.value ?? "—";
        const status = r["status"];
        const statusBadge = status && typeof status === "object" && "label" in (status as object)
          ? { label: String((status as { label: string }).label), tone: ((status as { tone?: Tone }).tone ?? "grey") as Tone }
          : badge(String(r["tab"] ?? "—"));
        return [
          String(r["name"] ?? "—"),
          String(r["location"] ?? "—"),
          `${stat("Deliveries")} deliveries`,
          "—",
          stat("On-time"),
          "—",
          stat("Rating"),
          statusBadge,
        ];
      });
    } catch {
      return [];
    }
  },

  async getEarnings(): Promise<RiderEarningsRow[]> {
    try {
      const res = await api.get<unknown>("/api/v1/admin/riders/earnings");
      return extract<Record<string, unknown>>(res).map((r) => {
        const metrics = (r["metrics"] as Array<{ label: string; value: string }> | undefined) ?? [];
        const base = metrics.find((m) => m.label === "Base")?.value ?? "—";
        const incentive = metrics.find((m) => m.label === "Incentive")?.value ?? "—";
        const deduction = metrics.find((m) => m.label === "Deduction")?.value ?? "—";
        const s = r["status"] as { label: string; tone: Tone } | undefined;
        return [
          String(r["person"] ?? "—"),
          String(metrics.find((m) => m.label === "Store")?.value ?? "—"),
          base,
          incentive,
          deduction,
          String(r["net"] ?? "—"),
          String(r["tab"] ?? metrics.find((m) => m.label === "Cycle")?.value ?? "This week"),
          s ?? badge(String(r["status"] ?? "—")),
        ];
      });
    } catch {
      return [];
    }
  },

  async listUnassignedOrders(q?: string): Promise<UnassignedOrder[]> {
    return api.get<UnassignedOrder[]>("/api/v1/admin/dispatch/assignable-orders", { limit: 50, ...(q ? { q } : {}) });
  },

  async assignOrder(orderId: string, riderId: string, note?: string): Promise<AssignOrderResult> {
    return api.post<AssignOrderResult>("/api/v1/admin/dispatch/assign", { orderId, riderId, ...(note ? { note } : {}) });
  },

  async getIncidents(): Promise<RiderIncidentRow[]> {
    try {
      const res = await api.get<unknown>("/api/v1/rider/dispatch/incidents");
      return extract<Record<string, unknown>>(res).map((r) => [
        String(r["id"] ?? "—"),
        String(r["rider"] ?? "—"),
        String(r["type"] ?? "—"),
        String(r["order"] ?? "—"),
        String(r["zone"] ?? "—"),
        String(r["detail"] ?? "—"),
        String(r["age"] ?? "—"),
        badge(String(r["status"] ?? "Open")),
      ]);
    } catch {
      return [];
    }
  },

  async setBreak(riderId: string, onBreak: boolean) {
    return api.post<{ name: string; onBreak: boolean }>(`/api/v1/rider/dispatch/riders/${riderId}/break`, { onBreak });
  },

  async raiseIncident(riderId: string, detail: string) {
    return api.post<{ name: string }>(`/api/v1/rider/dispatch/riders/${riderId}/incident`, { detail, type: "Incident" });
  },

  async approveSettlement(riderId: string) {
    return api.post<{ name: string; amount: number }>(`/api/v1/rider/dispatch/riders/${riderId}/settlement`, {});
  },
};
