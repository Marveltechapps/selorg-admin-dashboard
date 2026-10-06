import type { PromoCard, PromoBanner, PromoKind, CampaignAction } from "@/types/promotions";
import type { WorkspaceRow } from "@/types/common";

export interface CreateCouponInput {
  code: string;
  name?: string;
  discountType: "percent" | "flat" | "free_delivery";
  discountValue: number;
  minOrderAmount?: number;
  validFrom?: string;
  validTo?: string;
}

export interface CouponStats {
  total: number;
  active: number;
  expired: number;
  inactive: number;
  totalRedemptions: number;
}

export interface PromotionsService {
  listCoupons(): Promise<PromoCard[]>;
  listPromotions(): Promise<PromoCard[]>;
  listBanners(): Promise<PromoBanner[]>;
  listAnalytics(): Promise<WorkspaceRow[]>;
  listStats(): Promise<CouponStats | null>;
  setCampaignStatus(kind: PromoKind, code: string, action: CampaignAction): Promise<PromoCard>;
  createCoupon(input: CreateCouponInput): Promise<PromoCard>;
  updateCoupon(id: string, input: Omit<CreateCouponInput, "code">): Promise<PromoCard>;
  deleteCoupon(id: string): Promise<void>;
}
