import type { Badge } from "@/types/common";

export type PromoKind = "coupon" | "promotion";

/** A coupon or promotion in the `promotions` campaign-card layout — "Coupons"/"Promotions" tabs
 * (columns: Code/name, Type, Scope, Value, Min order, Usage, Window, Status from
 * workspace/data/commerce.ts COMMERCE_CONFIGS.promotions). Rendered as a lightweight campaign
 * card grid rather than a table or kanban — the real transcribed data only carries 4 lifecycle
 * states (Live/Scheduled/Expired/Draft), not enough states to justify a kanban board. */
export interface PromoCard {
  kind: PromoKind;
  id?: string;
  code: string;
  type: string;
  scope: string;
  value: string;
  minOrder: string;
  usage: string;
  window: string;
  status: Badge;
  /** Raw values used to prefill the edit form (real coupons only). */
  form?: CouponFormValues;
}

export type CampaignAction = "pause" | "activate" | "end";

export type DiscountType = "percent" | "flat" | "free_delivery" | "bogo" | "cashback" | "tiered_flat";

export interface CouponFormValues {
  code: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  /** yyyy-mm-dd, or "" when unset */
  validFrom: string;
  validTo: string;
}

export interface BannerFormValues {
  title: string;
  imageUrl: string;
  slot: string;
  link: string;
  isActive: boolean;
  /** yyyy-mm-dd, or "" when unset */
  startDate: string;
  endDate: string;
}

/** A banner in the "Banners" tab. `views` is kept for older seed rows; live banners use the image and schedule. */
export interface PromoBanner {
  id?: string;
  name: string;
  imageUrl?: string;
  link?: string;
  slot: string;
  views: string;
  window: string;
  status: Badge;
  isActive?: boolean;
  form?: BannerFormValues;
}
