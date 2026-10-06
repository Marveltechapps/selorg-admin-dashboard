import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_COUPONS, SEED_PROMOTIONS, SEED_BANNERS } from "@/services/catalog/promotionsSeed";
import { COMMERCE_CONFIGS } from "@/services/workspace/data/commerce";
import type { PromoCard, PromoKind } from "@/types/promotions";
import type { PromotionsService, CreateCouponInput } from "@/services/catalog/promotionsService";

const couponsTable = createMockTable<PromoCard>("selorg.promotions.coupons", SEED_COUPONS);
const promotionsTable = createMockTable<PromoCard>("selorg.promotions.promotions", SEED_PROMOTIONS);

function tableFor(kind: PromoKind) {
  return kind === "coupon" ? couponsTable : promotionsTable;
}

export const mockPromotionsService: PromotionsService = {
  async listCoupons() {
    await mockDelay();
    return couponsTable.all();
  },

  async listPromotions() {
    await mockDelay();
    return promotionsTable.all();
  },

  async listBanners() {
    await mockDelay();
    return SEED_BANNERS;
  },

  async listAnalytics() {
    await mockDelay();
    return COMMERCE_CONFIGS.promotions?.rows.Analytics ?? [];
  },

  async listStats() { return null; },

  async createCoupon(_input: CreateCouponInput): Promise<PromoCard> {
    throw new MockApiError("createCoupon not supported in mock");
  },

  async updateCoupon(): Promise<PromoCard> {
    throw new MockApiError("updateCoupon not supported in mock");
  },

  async deleteCoupon(id: string): Promise<void> {
    await mockDelay(180);
    const coupons = tableFor("coupon");
    coupons.update((rows) => rows.filter((card) => (card.id || card.code) !== id));
  },

  async setCampaignStatus(kind, code, action) {
    await mockDelay(200);
    const table = tableFor(kind);
    let updated: PromoCard | undefined;
    table.update((rows) =>
      rows.map((card) => {
        if (card.code !== code) return card;
        updated =
          action === "end"
            ? { ...card, status: { label: "Expired", tone: "red" } }
            : action === "pause"
              ? { ...card, status: { label: "Paused", tone: "grey" } }
              : { ...card, status: { label: "Live", tone: "green" } };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`${kind === "coupon" ? "Coupon" : "Promotion"} ${code} not found`);
    return updated;
  },
};
