import { api } from "@/lib/apiClient";
import type { PromoCard, PromoBanner, PromoKind } from "@/types/promotions";
import type { WorkspaceRow } from "@/types/common";
import type { PromotionsService } from "./promotionsService";

export const realPromotionsService: PromotionsService = {
  async listCoupons(): Promise<PromoCard[]> {
    const res = await api.get<{ list?: PromoCard[] } | PromoCard[]>("/api/v1/customer/admin/coupons");
    if (Array.isArray(res)) return res;
    return (res as { list?: PromoCard[] }).list ?? [];
  },

  async listPromotions(): Promise<PromoCard[]> {
    // No separate promotions endpoint — reuse coupon list and filter by type
    const res = await api.get<{ data?: PromoCard[]; list?: PromoCard[] } | PromoCard[]>("/api/v1/customer/admin/coupons");
    const all = Array.isArray(res) ? res : ((res as { data?: PromoCard[]; list?: PromoCard[] }).data ?? (res as { data?: PromoCard[]; list?: PromoCard[] }).list ?? []);
    return all.filter((c) => (c as PromoCard & { type?: string }).type === "promotion");
  },

  async listBanners(): Promise<PromoBanner[]> {
    // Prefer admin banners; fall back to customer list route (GET /api/v1/customer/banners)
    const res = await api.get<
      | Array<Record<string, unknown>>
      | { list?: Array<Record<string, unknown>>; data?: Array<Record<string, unknown>> }
    >("/api/v1/customer/admin/banners");
    const rows = Array.isArray(res)
      ? res
      : ((res as { data?: Array<Record<string, unknown>>; list?: Array<Record<string, unknown>> }).data ??
        (res as { list?: Array<Record<string, unknown>> }).list ??
        []);

    return rows.map((raw) => {
      const title = String(raw.title ?? raw.bannerId ?? raw.name ?? "Banner");
      const slot = String(raw.slot ?? "—");
      const isActive = raw.isActive !== false;
      const start = raw.startDate ? new Date(String(raw.startDate)) : null;
      const end = raw.endDate ? new Date(String(raw.endDate)) : null;
      const window =
        start && end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())
          ? `${start.toLocaleDateString("en-IN")} – ${end.toLocaleDateString("en-IN")}`
          : "Always on";
      return {
        name: title,
        slot,
        views: String(raw.views ?? raw.viewCount ?? "—"),
        window,
        status: isActive
          ? { label: "Live", tone: "green" as const }
          : { label: "Off", tone: "grey" as const },
      };
    });
  },

  async listAnalytics(): Promise<WorkspaceRow[]> {
    return api.get<WorkspaceRow[]>("/api/v1/admin/analytics/revenue");
  },

  async setCampaignStatus(kind: PromoKind, code: string, action: "pause" | "activate"): Promise<PromoCard> {
    // Both coupons and promotions use the same coupon PUT endpoint
    void kind;
    return api.put<PromoCard>(`/api/v1/customer/admin/coupons/${code}`, { status: action === "activate" ? "active" : "paused" });
  },
};
