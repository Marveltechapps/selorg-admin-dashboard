import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { promotionsService } from "@/services/catalog";
import type { PromoKind } from "@/types/promotions";
import type { CreateCouponInput } from "@/services/catalog/promotionsService";

const COUPONS_KEY = ["promotions-coupons"];
const PROMOTIONS_KEY = ["promotions-promotions"];
const BANNERS_KEY = ["promotions-banners"];
const ANALYTICS_KEY = ["promotions-analytics"];

export function useCoupons() {
  return useQuery({ queryKey: COUPONS_KEY, queryFn: () => promotionsService.listCoupons() });
}

export function usePromotionCampaigns() {
  return useQuery({ queryKey: PROMOTIONS_KEY, queryFn: () => promotionsService.listPromotions() });
}

export function useBanners() {
  return useQuery({ queryKey: BANNERS_KEY, queryFn: () => promotionsService.listBanners() });
}

export function usePromoAnalytics() {
  return useQuery({ queryKey: ANALYTICS_KEY, queryFn: () => promotionsService.listAnalytics() });
}

export function usePromoStats() {
  return useQuery({ queryKey: ["promotions-stats"], queryFn: () => promotionsService.listStats() });
}

export function useSetCampaignStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, code, action }: { kind: PromoKind; code: string; action: "pause" | "activate" }) =>
      promotionsService.setCampaignStatus(kind, code, action),
    onSuccess: (_, vars) =>
      queryClient.invalidateQueries({ queryKey: vars.kind === "coupon" ? COUPONS_KEY : PROMOTIONS_KEY }),
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => promotionsService.deleteCoupon(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: COUPONS_KEY }),
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCouponInput) => promotionsService.createCoupon(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: COUPONS_KEY }),
  });
}
