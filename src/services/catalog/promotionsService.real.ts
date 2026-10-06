import { api } from "@/lib/apiClient";
import type { PromoCard, PromoBanner, PromoKind, CampaignAction, CouponFormValues } from "@/types/promotions";
import type { WorkspaceRow } from "@/types/common";
import type { Tone } from "@/types/common";
import type { PromotionsService, CreateCouponInput, CouponStats } from "./promotionsService";

interface RawCoupon {
  _id?: string;
  code: string;
  name?: string;
  discountType?: string;
  discountValue?: number;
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
}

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

function formatDateRange(raw: RawCoupon): string {
  const from = raw.validFrom ?? raw.startDate;
  const to = raw.validTo ?? raw.endDate;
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

function formValues(raw: RawCoupon): CouponFormValues {
  const dt = (raw.discountType ?? "percent").toLowerCase();
  return {
    code: raw.code,
    name: raw.name && raw.name !== raw.code ? raw.name : "",
    discountType: dt.includes("free") ? "free_delivery" : dt.includes("flat") || dt === "fixed" ? "flat" : "percent",
    discountValue: raw.discountValue ?? 0,
    minOrderAmount: raw.minOrderAmount ?? raw.minOrderValue ?? 0,
    validFrom: toDateInput(raw.validFrom ?? raw.startDate),
    validTo: toDateInput(raw.validTo ?? raw.endDate),
  };
}

function normaliseCoupon(raw: RawCoupon, kind: PromoKind = "coupon"): PromoCard {
  const dt = (raw.discountType ?? "percent").toLowerCase();
  const typeLabel = dt.includes("flat") || dt === "fixed" ? "Flat" : dt.includes("free") ? "Free delivery" : "% Off";
  const minOrder = raw.minOrderAmount ?? raw.minOrderValue ?? 0;
  const limit = raw.usageLimit ?? null;
  const used = raw.usageCount ?? 0;
  const usageStr = limit ? `${used.toLocaleString("en-IN")} / ${limit.toLocaleString("en-IN")}` : `${used.toLocaleString("en-IN")} used`;
  const value = dt.includes("free") ? "Free" : dt.includes("flat") || dt === "fixed"
    ? `₹${(raw.discountValue ?? 0).toLocaleString("en-IN")}`
    : `${raw.discountValue ?? 0}%`;

  return {
    kind,
    id: raw._id,
    code: raw.code,
    type: typeLabel,
    scope: "All orders",
    value,
    minOrder: minOrder > 0 ? `₹${minOrder.toLocaleString("en-IN")}` : "—",
    usage: usageStr,
    window: formatDateRange(raw),
    status: statusBadge(raw),
    form: formValues(raw),
  };
}

export const realPromotionsService: PromotionsService = {
  async listCoupons(): Promise<PromoCard[]> {
    try {
      const res = await api.get<RawCoupon[] | { items?: RawCoupon[]; list?: RawCoupon[] }>("/api/v1/customer/admin/coupons");
      const items: RawCoupon[] = Array.isArray(res) ? res : ((res as { items?: RawCoupon[] }).items ?? (res as { list?: RawCoupon[] }).list ?? []);
      return items.map((c) => normaliseCoupon(c, "coupon"));
    } catch { return []; }
  },

  async listPromotions(): Promise<PromoCard[]> {
    return [];
  },

  async listBanners(): Promise<PromoBanner[]> {
    try {
      const res = await api.get<{ list?: PromoBanner[] } | PromoBanner[]>("/api/v1/customer/banners");
      if (Array.isArray(res)) return res;
      return (res as { list?: PromoBanner[] }).list ?? [];
    } catch { return []; }
  },

  async listAnalytics(): Promise<WorkspaceRow[]> {
    try {
      const res = await api.get<{ category?: string; value?: number; percentage?: number }[]>("/api/v1/admin/analytics/revenue");
      if (!Array.isArray(res)) return [];
      return res
        .filter((r) => Array.isArray(r) || (typeof r === "object" && r !== null && "category" in r))
        .map((r) => {
          if (Array.isArray(r)) return r as WorkspaceRow;
          const pct = r.percentage != null ? `${r.percentage.toFixed(1)}%` : "—";
          const val = r.value != null ? `₹${r.value.toLocaleString("en-IN")}` : "—";
          return [r.category ?? "—", "Revenue", "All", val, "—", pct, "—", { label: "Live", tone: "green" as const }] as WorkspaceRow;
        });
    } catch { return []; }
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
    const raw = await api.put<RawCoupon>(`/api/v1/customer/admin/coupons/${id}`, {
      ...(input.name ? { name: input.name } : {}),
      discountType: input.discountType,
      discountValue: input.discountValue,
      minOrderAmount: input.minOrderAmount ?? 0,
      ...(input.validFrom ? { validFrom: input.validFrom } : {}),
      ...(input.validTo ? { validTo: input.validTo } : {}),
    });
    return normaliseCoupon(raw, "coupon");
  },

  async deleteCoupon(id: string): Promise<void> {
    await api.delete(`/api/v1/customer/admin/coupons/${id}`);
  },

  async createCoupon(input: CreateCouponInput): Promise<PromoCard> {
    const raw = await api.post<RawCoupon>("/api/v1/customer/admin/coupons", {
      code: input.code.toUpperCase(),
      name: input.name || input.code.toUpperCase(),
      discountType: input.discountType,
      discountValue: input.discountValue,
      minOrderAmount: input.minOrderAmount ?? 0,
      validFrom: input.validFrom || undefined,
      validTo: input.validTo || undefined,
      isActive: true,
    });
    return normaliseCoupon(raw, "coupon");
  },
};
