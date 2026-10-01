import { api } from "@/lib/apiClient";
import type { LiveRider, RiderDirectoryEntry } from "@/types/rider";
import type { Tone } from "@/types/common";
import type { RidersService, RiderStats, RiderPerformanceRow, RiderEarningsRow, RiderIncidentRow, UnassignedOrder } from "./ridersService";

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
        return {
          id: String(r["_id"] ?? r["id"] ?? i),
          name: String(r["name"] ?? r["fullName"] ?? "Rider"),
          hub: String(r["hub"] ?? r["darkStore"] ?? r["assignedStore"] ?? "—"),
          currentOrder: String(r["currentOrder"] ?? r["activeOrder"] ?? r["activeOrderId"] ?? "—"),
          zone: String(r["zone"] ?? "—"),
          eta: String(r["eta"] ?? "—"),
          vehicle: String(r["vehicle"] ?? r["vehicleType"] ?? "—"),
          rating: String(r["rating"] ?? "—"),
          status: badge(String(r["status"] ?? "Online")),
          x: Number(r["x"] ?? loc?.lng ?? r["lng"] ?? 50),
          y: Number(r["y"] ?? loc?.lat ?? r["lat"] ?? 50),
        };
      });
    } catch {
      return [];
    }
  },

  async listDirectory(): Promise<RiderDirectoryEntry[]> {
    try {
      const res = await api.get<unknown>("/api/v1/admin/riders");
      return extract<Record<string, unknown>>(res).map((r) => ({
        name: String(r["name"] ?? r["fullName"] ?? "Rider"),
        hub: String(r["hub"] ?? r["darkStore"] ?? r["assignedStore"] ?? "—"),
        phone: String(r["phone"] ?? r["mobile"] ?? "—"),
        zone: String(r["zone"] ?? "—"),
        kyc: r["kycStatus"] === "verified" ? "KYC verified" : String(r["kycStatus"] ?? "—"),
        vehicle: String(r["vehicle"] ?? r["vehicleType"] ?? "—"),
        rating: String(r["rating"] ?? "—"),
        status: badge(String(r["status"] ?? r["onboardingStatus"] ?? "—")),
      }));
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
      const res = await api.get<unknown>("/api/v1/admin/picker/pickers?role=rider&limit=50");
      return extract<Record<string, unknown>>(res).map((r) => {
        const rated = Number(r["onTimeDeliveries"] ?? 0) + Number(r["lateDeliveries"] ?? 0);
        const onTime = rated === 0 ? "—" : `${Math.round((Number(r["onTimeDeliveries"] ?? 0) / rated) * 100)}% on-time`;
        const acceptRate = "—";
        const avgTime = "—";
        const rating = (Number(r["ratingCount"] ?? 0) >= 5)
          ? `${(Math.round((Number(r["ratingSum"] ?? 0) / Number(r["ratingCount"] ?? 1)) * 10) / 10).toFixed(1)}`
          : "—";
        const trips = String(r["totalTrips"] ?? 0);
        const label = String(r["status"] ?? "ACTIVE");
        return [
          String(r["name"] ?? "—"),
          String(r["currentLocationId"] ?? "—"),
          `${trips} deliveries`,
          acceptRate,
          onTime,
          avgTime,
          rating,
          badge(label),
        ];
      });
    } catch {
      return [];
    }
  },

  async getEarnings(): Promise<RiderEarningsRow[]> {
    try {
      const res = await api.get<unknown>("/api/v1/admin/picker/earnings?role=rider");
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
          String(metrics.find((m) => m.label === "Cycle")?.value ?? "—"),
          s ?? badge(String(r["status"] ?? "—")),
        ];
      });
    } catch {
      return [];
    }
  },

  async listUnassignedOrders(): Promise<UnassignedOrder[]> {
    try {
      const res = await api.get<unknown>("/api/v1/rider/dispatch/unassigned?limit=30");
      const raw = res as Record<string, unknown>;
      const orders: Record<string, unknown>[] = Array.isArray(raw["orders"])
        ? (raw["orders"] as Record<string, unknown>[])
        : extract<Record<string, unknown>>(res);
      return orders.map((o) => ({
        id: String(o["id"] ?? o["_id"] ?? ""),
        customerName: String(o["customerName"] ?? o["customer_name"] ?? "Customer"),
        pickupLocation: typeof o["pickupLocation"] === "object"
          ? String((o["pickupLocation"] as Record<string, unknown>)?.["address"] ?? "—")
          : String(o["pickupLocation"] ?? "—"),
        dropLocation: typeof o["dropLocation"] === "object"
          ? String((o["dropLocation"] as Record<string, unknown>)?.["address"] ?? "—")
          : String(o["dropLocation"] ?? "—"),
        priority: (o["priority"] as "high" | "medium" | "low") ?? "low",
        etaMinutes: Number(o["etaMinutes"] ?? 0),
        zone: String(o["zone"] ?? "—"),
      })).filter((o) => o.id);
    } catch {
      return [];
    }
  },

  async assignOrder(orderId: string, riderId: string): Promise<void> {
    await api.post("/api/v1/rider/dispatch/assign", { orderId, riderId });
  },

  async getIncidents(): Promise<RiderIncidentRow[]> {
    try {
      const res = await api.get<unknown>("/api/v1/rider/compliance?limit=50");
      return extract<Record<string, unknown>>(res).map((r) => [
        String(r["incidentId"] ?? r["_id"] ?? "—"),
        String(r["riderName"] ?? r["riderId"] ?? "—"),
        String(r["type"] ?? r["incidentType"] ?? "—"),
        String(r["orderId"] ?? "—"),
        String(r["zone"] ?? "—"),
        String(r["details"] ?? r["description"] ?? "—"),
        String(r["age"] ?? "—"),
        badge(String(r["status"] ?? "Open")),
      ]);
    } catch {
      return [];
    }
  },
};
