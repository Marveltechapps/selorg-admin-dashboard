import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { promotionsService } from "@/services/catalog";
import type { PromoKind, CampaignAction } from "@/types/promotions";
import type { CreateCouponInput } from "@/services/catalog/promotionsService";

const COUPONS_KEY = ["promotions-coupons"];
const PROMOTIONS_KEY = ["promotions-promotions"];
const BANNERS_KEY = ["promotions-banners"];
const ANALYTICS_KEY = ["promotions-analytics"];
const STATS_KEY = ["promotions-stats"];

function refreshCampaigns(queryClient: QueryClient, kind: PromoKind = "coupon") {
  queryClient.invalidateQueries({ queryKey: kind === "coupon" ? COUPONS_KEY : PROMOTIONS_KEY });
  queryClient.invalidateQueries({ queryKey: STATS_KEY });
}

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
  return useQuery({ queryKey: STATS_KEY, queryFn: () => promotionsService.listStats() });
}

export function useSetCampaignStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, code, action }: { kind: PromoKind; code: string; action: CampaignAction }) =>
      promotionsService.setCampaignStatus(kind, code, action),
    onSuccess: (_, vars) => refreshCampaigns(queryClient, vars.kind),
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => promotionsService.deleteCoupon(id),
    onSuccess: () => refreshCampaigns(queryClient),
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Omit<CreateCouponInput, "code"> }) =>
      promotionsService.updateCoupon(id, input),
    onSuccess: () => refreshCampaigns(queryClient),
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCouponInput) => promotionsService.createCoupon(input),
    onSuccess: () => refreshCampaigns(queryClient),
  });
}
