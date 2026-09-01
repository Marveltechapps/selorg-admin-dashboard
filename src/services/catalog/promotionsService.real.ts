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
    const res = await api.get<{ list?: PromoBanner[] } | PromoBanner[]>("/api/v1/customer/banners");
    if (Array.isArray(res)) return res;
    return (res as { list?: PromoBanner[] }).list ?? [];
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
