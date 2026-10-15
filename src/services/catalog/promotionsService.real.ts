import { api } from "@/lib/apiClient";
import type { PromoCard, PromoBanner, PromoKind, CampaignAction, CouponFormValues, DiscountType, BannerFormValues } from "@/types/promotions";
import type { WorkspaceRow, Tone } from "@/types/common";
import type { PromotionsService, CreateCouponInput, CouponStats, BannerInput } from "./promotionsService";

interface RawCoupon {
  _id?: string;
  code: string;
  name?: string;
  discountType?: string;
  discountValue?: number;
  discountOn?: string;
  minOrderValue?: number;
  minOrderAmount?: number;
  usageLimit?: number | null;
  usageCount?: number;
  startDate?: string;
  endDate?: string;
  validFrom?: string | null;
  validTo?: string | null;
  status?: string;
  isActive?: boolean;
  showInSections?: string[];
}

interface RawBanner {
  _id?: string;
  title?: string;
  imageUrl?: string;
  bannerImageUrl?: string;
  slot?: string;
  link?: string;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
  order?: number;
}

const PROMO_TYPES = new Set(["bogo", "cashback", "tiered_flat", "tiered"]);

function statusBadge(raw: RawCoupon): { label: string; tone: Tone } {
  if (raw.status === "expired") return { label: "Expired", tone: "red" };
  if (!raw.isActive || raw.status === "paused") return { label: "Paused", tone: "grey" };
  const now = Date.now();
  const start = raw.startDate ? new Date(raw.startDate).getTime() : 0;
  const end = raw.endDate ? new Date(raw.endDate).getTime() : Infinity;
  if (now < start) return { label: "Scheduled", tone: "blue" };
  if (now > end) return { label: "Expired", tone: "red" };
  return { label: "Live", tone: "green" };
}

function formatDateRange(from?: string | null, to?: string | null): string {
  if (!from && !to) return "—";
  const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" });
  if (from && to) return `${fmt(from)} – ${fmt(to)}`;
  if (from) return `From ${fmt(from)}`;
  return `Until ${fmt(to!)}`;
}

function toDateInput(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function discountKind(rawType: string | undefined): DiscountType {
  const dt = (rawType ?? "percent").toLowerCase();
  if (dt.includes("free")) return "free_delivery";
  if (dt === "bogo") return "bogo";
  if (dt === "cashback") return "cashback";
  if (dt.includes("tier")) return "tiered_flat";
  if (dt.includes("flat") || dt === "fixed") return "flat";
  return "percent";
}

function apiDiscountType(kind: DiscountType): string {
  if (kind === "bogo") return "BOGO";
  if (kind === "cashback") return "CASHBACK";
  if (kind === "tiered_flat") return "TIERED_FLAT";
  return kind;
}

function typeLabel(kind: DiscountType): string {
  if (kind === "bogo") return "BOGO";
  if (kind === "cashback") return "Cashback";
  if (kind === "tiered_flat") return "Tiered";
  if (kind === "free_delivery") return "Free delivery";
  if (kind === "flat") return "Flat";
  return "% Off";
}

function scopeLabel(raw: RawCoupon): string {
  const on = (raw.discountOn ?? "CART_TOTAL").toUpperCase();
  if (on === "DELIVERY_FEE") return "Delivery fee";
  if (on === "CATEGORY") return "Category";
  if (on === "SPECIFIC_SKU") return "Selected products";
  return "All orders";
}

function isPromotion(raw: RawCoupon): boolean {
  const sections = (raw.showInSections ?? []).map((s) => s.toUpperCase());
  if (sections.includes("PROMOTIONS")) return true;
  return PROMO_TYPES.has((raw.discountType ?? "").toLowerCase());
}

function formValues(raw: RawCoupon): CouponFormValues {
  return {
    code: raw.code,
    name: raw.name && raw.name !== raw.code ? raw.name : "",
    discountType: discountKind(raw.discountType),
    discountValue: raw.discountValue ?? 0,
    minOrderAmount: raw.minOrderAmount ?? raw.minOrderValue ?? 0,
    validFrom: toDateInput(raw.validFrom ?? raw.startDate),
    validTo: toDateInput(raw.validTo ?? raw.endDate),
  };
}

function valueLabel(kind: DiscountType, amount: number): string {
  if (kind === "free_delivery") return "Free";
  if (kind === "flat" || kind === "cashback" || kind === "tiered_flat") return `₹${amount.toLocaleString("en-IN")}`;
  if (kind === "bogo") return amount > 0 ? `${amount} off` : "Buy 1 get 1";
  return `${amount}%`;
}

function normaliseCoupon(raw: RawCoupon, kind: PromoKind = "coupon"): PromoCard {
  const discount = discountKind(raw.discountType);
  const minOrder = raw.minOrderAmount ?? raw.minOrderValue ?? 0;
  const limit = raw.usageLimit ?? null;
  const used = raw.usageCount ?? 0;
  const usageStr = limit ? `${used.toLocaleString("en-IN")} / ${limit.toLocaleString("en-IN")}` : `${used.toLocaleString("en-IN")} used`;

  return {
    kind,
    id: raw._id,
    code: raw.code,
    type: typeLabel(discount),
    scope: scopeLabel(raw),
    value: valueLabel(discount, raw.discountValue ?? 0),
    minOrder: minOrder > 0 ? `₹${minOrder.toLocaleString("en-IN")}` : "—",
    usage: usageStr,
    window: formatDateRange(raw.validFrom ?? raw.startDate, raw.validTo ?? raw.endDate),
    status: statusBadge(raw),
    form: formValues(raw),
  };
}

function couponPayload(input: Omit<CreateCouponInput, "code"> & { code?: string }) {
  return {
    ...(input.code ? { code: input.code.toUpperCase() } : {}),
    ...(input.name ? { name: input.name } : {}),
    discountType: apiDiscountType(input.discountType),
    discountValue: input.discountValue,
    minOrderAmount: input.minOrderAmount ?? 0,
    ...(input.validFrom ? { validFrom: input.validFrom } : {}),
    ...(input.validTo ? { validTo: input.validTo } : {}),
    ...(input.showInSections ? { showInSections: input.showInSections } : {}),
  };
}

interface CampaignSplit {
  coupons: PromoCard[];
  promotions: PromoCard[];
}

let inflightCampaigns: Promise<CampaignSplit> | null = null;

async function loadCampaigns(): Promise<CampaignSplit> {
  if (inflightCampaigns) return inflightCampaigns;
  inflightCampaigns = (async () => {
    const res = await api.get<RawCoupon[] | { items?: RawCoupon[]; list?: RawCoupon[] }>("/api/v1/customer/admin/coupons?limit=500");
    const items: RawCoupon[] = Array.isArray(res) ? res : (res.items ?? res.list ?? []);
    const coupons: PromoCard[] = [];
    const promotions: PromoCard[] = [];
    for (const raw of items) {
      if (isPromotion(raw)) promotions.push(normaliseCoupon(raw, "promotion"));
      else coupons.push(normaliseCoupon(raw, "coupon"));
    }
    return { coupons, promotions };
  })().finally(() => {
    inflightCampaigns = null;
  });
  return inflightCampaigns;
}

function bannerStatus(raw: RawBanner): { label: string; tone: Tone } {
  const now = Date.now();
  const start = raw.startDate ? new Date(raw.startDate).getTime() : 0;
  const end = raw.endDate ? new Date(raw.endDate).getTime() : Infinity;
  if (!raw.isActive) return { label: "Paused", tone: "grey" };
  if (start && now < start) return { label: "Scheduled", tone: "blue" };
  if (Number.isFinite(end) && now > end) return { label: "Expired", tone: "red" };
  return { label: "Live", tone: "green" };
}

const SLOT_LABELS: Record<string, string> = {
  hero: "Hero",
  small: "Small",
  mid: "Mid",
  large: "Large",
  info: "Info",
  category: "Category",
};

function bannerForm(raw: RawBanner): BannerFormValues {
  return {
    title: raw.title ?? "",
    imageUrl: raw.imageUrl || raw.bannerImageUrl || "",
    slot: raw.slot || "hero",
    link: raw.link ?? "",
    isActive: raw.isActive !== false,
    startDate: toDateInput(raw.startDate),
    endDate: toDateInput(raw.endDate),
  };
}

function normaliseBanner(raw: RawBanner): PromoBanner {
  const imageUrl = raw.imageUrl || raw.bannerImageUrl || "";
  const slot = (raw.slot || "hero").toLowerCase();
  return {
    id: raw._id,
    name: raw.title || "Untitled banner",
    imageUrl,
    link: raw.link ?? "",
    slot: SLOT_LABELS[slot] ?? slot,
    views: raw.order != null ? `#${raw.order}` : "—",
    window: formatDateRange(raw.startDate, raw.endDate),
    status: bannerStatus(raw),
    isActive: raw.isActive !== false,
    form: bannerForm(raw),
  };
}

function bannerPayload(input: BannerInput) {
  const link = input.link.trim();
  return {
    title: input.title.trim(),
    imageUrl: input.imageUrl.trim(),
    bannerImageUrl: input.imageUrl.trim(),
    slot: input.slot || "hero",
    link: link || undefined,
    redirectType: link ? "url" : "none",
    redirectValue: link || undefined,
    isActive: input.isActive,
    ...(input.startDate ? { startDate: input.startDate } : {}),
    ...(input.endDate ? { endDate: input.endDate } : {}),
  };
}

function usageCount(card: PromoCard): number {
  const match = card.usage.replace(/,/g, "").match(/^(\d+)/);
  return match ? Number(match[1]) : 0;
}

export const realPromotionsService: PromotionsService = {
  async listCoupons(): Promise<PromoCard[]> {
    return (await loadCampaigns()).coupons;
  },

  async listPromotions(): Promise<PromoCard[]> {
    return (await loadCampaigns()).promotions;
  },

  async listCampaigns() {
    return loadCampaigns();
  },

  async listBanners(): Promise<PromoBanner[]> {
    const res = await api.get<RawBanner[] | { list?: RawBanner[] }>("/api/v1/customer/admin/banners");
    const items = Array.isArray(res) ? res : (res.list ?? []);
    return items.map(normaliseBanner);
  },

  async listAnalytics(): Promise<WorkspaceRow[]> {
    const { coupons, promotions } = await loadCampaigns();
    return [...coupons, ...promotions]
      .sort((a, b) => usageCount(b) - usageCount(a))
      .map((card) => [card.code, card.type, card.scope, card.value, card.minOrder, card.usage, card.window, card.status]);
  },

  async listStats(): Promise<CouponStats | null> {
    try { return await api.get<CouponStats>("/api/v1/customer/admin/coupons/stats"); }
    catch { return null; }
  },

  async setCampaignStatus(kind: PromoKind, code: string, action: CampaignAction): Promise<PromoCard> {
    const status = action === "activate" ? "active" : action === "end" ? "expired" : "paused";
    const raw = await api.put<RawCoupon>(`/api/v1/customer/admin/coupons/${code}`, { status, isActive: action === "activate" });
    return normaliseCoupon(raw, kind);
  },

  async updateCoupon(id: string, input: Omit<CreateCouponInput, "code">): Promise<PromoCard> {
    const raw = await api.put<RawCoupon>(`/api/v1/customer/admin/coupons/${id}`, couponPayload(input));
    return normaliseCoupon(raw, isPromotion(raw) ? "promotion" : "coupon");
  },

  async deleteCoupon(id: string): Promise<void> {
    await api.delete(`/api/v1/customer/admin/coupons/${id}`);
  },

  async createCoupon(input: CreateCouponInput): Promise<PromoCard> {
    const raw = await api.post<RawCoupon>("/api/v1/customer/admin/coupons", {
      ...couponPayload(input),
      name: input.name || input.code.toUpperCase(),
      isActive: true,
    });
    return normaliseCoupon(raw, isPromotion(raw) ? "promotion" : "coupon");
  },

  async createBanner(input: BannerInput): Promise<PromoBanner> {
    const raw = await api.post<RawBanner>("/api/v1/customer/admin/banners", bannerPayload(input));
    return normaliseBanner(raw);
  },

  async updateBanner(id: string, input: BannerInput): Promise<PromoBanner> {
    const raw = await api.put<RawBanner>(`/api/v1/customer/admin/banners/${id}`, bannerPayload(input));
    return normaliseBanner(raw);
  },

  async deleteBanner(id: string): Promise<void> {
    await api.delete(`/api/v1/customer/admin/banners/${id}`);
  },

  async setBannerActive(id: string, isActive: boolean): Promise<PromoBanner> {
    const raw = await api.put<RawBanner>(`/api/v1/customer/admin/banners/${id}`, { isActive });
    return normaliseBanner(raw);
  },
};
