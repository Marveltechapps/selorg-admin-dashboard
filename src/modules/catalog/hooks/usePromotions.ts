import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { promotionsService } from "@/services/catalog";
import { getSocket } from "@/lib/socket";
import type { PromoKind, CampaignAction } from "@/types/promotions";
import type { BannerInput, CreateCouponInput } from "@/services/catalog/promotionsService";

const COUPONS_KEY = ["promotions-coupons"];
const PROMOTIONS_KEY = ["promotions-promotions"];
const BANNERS_KEY = ["promotions-banners"];
const ANALYTICS_KEY = ["promotions-analytics"];
const STATS_KEY = ["promotions-stats"];

const LIVE_MS = 12_000;
const CAMPAIGNS_KEY = ["promotions-campaigns"];

function whenVisible<T>(key: readonly unknown[], queryFn: () => Promise<T>, enabled: boolean) {
  return { queryKey: key, queryFn, enabled, refetchInterval: enabled ? LIVE_MS : (false as const) };
}

function refreshCampaigns(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: CAMPAIGNS_KEY });
  queryClient.invalidateQueries({ queryKey: COUPONS_KEY });
  queryClient.invalidateQueries({ queryKey: PROMOTIONS_KEY });
  queryClient.invalidateQueries({ queryKey: ANALYTICS_KEY });
  queryClient.invalidateQueries({ queryKey: STATS_KEY });
}

function refreshBanners(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: BANNERS_KEY });
}

/** Refresh every promotions tab when the API pushes a change, with polling as a fallback. */
export function usePromotionsLive() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const refresh = () => {
      refreshCampaigns(queryClient);
      refreshBanners(queryClient);
    };
    socket.on("promotions:update", refresh);
    return () => {
      socket.off("promotions:update", refresh);
    };
  }, [queryClient]);
}

/** One coupons request, split into coupons and promotions. Only runs while a campaign tab is open. */
export function usePromoCampaigns(enabled: boolean) {
  return useQuery(whenVisible(CAMPAIGNS_KEY, () => promotionsService.listCampaigns(), enabled));
}

export function useCoupons(enabled = true) {
  return useQuery(whenVisible(COUPONS_KEY, () => promotionsService.listCoupons(), enabled));
}

export function usePromotionCampaigns(enabled = true) {
  return useQuery(whenVisible(PROMOTIONS_KEY, () => promotionsService.listPromotions(), enabled));
}

export function useBanners(enabled = true) {
  return useQuery(whenVisible(BANNERS_KEY, () => promotionsService.listBanners(), enabled));
}

export function usePromoAnalytics(enabled = true) {
  return useQuery(whenVisible(ANALYTICS_KEY, () => promotionsService.listAnalytics(), enabled));
}

export function usePromoStats(enabled = true) {
  return useQuery(whenVisible(STATS_KEY, () => promotionsService.listStats(), enabled));
}

export function useSetCampaignStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, code, action }: { kind: PromoKind; code: string; action: CampaignAction }) =>
      promotionsService.setCampaignStatus(kind, code, action),
    onSuccess: () => refreshCampaigns(queryClient),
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

export function useCreateBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BannerInput) => promotionsService.createBanner(input),
    onSuccess: () => refreshBanners(queryClient),
  });
}

export function useUpdateBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: BannerInput }) => promotionsService.updateBanner(id, input),
    onSuccess: () => refreshBanners(queryClient),
  });
}

export function useDeleteBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => promotionsService.deleteBanner(id),
    onSuccess: () => refreshBanners(queryClient),
  });
}

export function useSetBannerActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => promotionsService.setBannerActive(id, isActive),
    onSuccess: () => refreshBanners(queryClient),
  });
}
