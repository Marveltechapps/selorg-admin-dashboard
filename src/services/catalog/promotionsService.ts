import type { PromoCard, PromoBanner, PromoKind, CampaignAction, BannerFormValues, DiscountType } from "@/types/promotions";
import type { WorkspaceRow } from "@/types/common";

export interface CreateCouponInput {
  code: string;
  name?: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount?: number;
  validFrom?: string;
  validTo?: string;
  /** PROMOTIONS puts the record on the Promotions tab. Defaults to the coupon list. */
  showInSections?: string[];
}

export type BannerInput = BannerFormValues;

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
  listCampaigns(): Promise<{ coupons: PromoCard[]; promotions: PromoCard[] }>;
  listBanners(): Promise<PromoBanner[]>;
  listAnalytics(): Promise<WorkspaceRow[]>;
  listStats(): Promise<CouponStats | null>;
  setCampaignStatus(kind: PromoKind, code: string, action: CampaignAction): Promise<PromoCard>;
  createCoupon(input: CreateCouponInput): Promise<PromoCard>;
  updateCoupon(id: string, input: Omit<CreateCouponInput, "code">): Promise<PromoCard>;
  deleteCoupon(id: string): Promise<void>;
  createBanner(input: BannerInput): Promise<PromoBanner>;
  updateBanner(id: string, input: BannerInput): Promise<PromoBanner>;
  deleteBanner(id: string): Promise<void>;
  setBannerActive(id: string, isActive: boolean): Promise<PromoBanner>;
}
