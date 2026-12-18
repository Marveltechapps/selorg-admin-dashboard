import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { directoryService } from "@/services/workforce";
import { riderDetailService, type RiderEarningsAdjustment, type RiderProfileInput } from "@/services/workforce/riderDetailService";
import type { Badge } from "@/types/common";
import type { WorkerKind } from "@/types/workforce";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

const key = (kind: WorkerKind) => ["workforce-directory", kind];
const detailKey = (kind: WorkerKind, id: string) => ["workforce-directory-detail", kind, id];

/** Socket pushes refresh instantly; polling is the safety net and tightens while the socket is down. */
function useLiveInterval() {
  return useOpsConnection() ? 15_000 : 8_000;
}

export function useDirectory(kind: WorkerKind) {
  const refetchInterval = useLiveInterval();
  return useQuery({
    queryKey: key(kind),
    queryFn: () => directoryService.list(kind),
    staleTime: 0,
    refetchInterval,
  });
}

export function usePickerDetail(kind: WorkerKind, id: string | undefined) {
  const refetchInterval = useLiveInterval();
  return useQuery({
    queryKey: detailKey(kind, id ?? ""),
    queryFn: () => directoryService.getById(kind, id!),
    enabled: !!id,
    staleTime: 0,
    refetchInterval: id ? refetchInterval * 2 : false,
  });
}

export function usePickerActivity(id: string | undefined, month: string) {
  return useQuery({
    queryKey: ["workforce-picker-activity", id ?? "", month],
    queryFn: () => directoryService.getActivity(id!, month),
    enabled: !!id,
    refetchInterval: 30_000,
  });
}

const riderHistoryKey = (id: string) => ["workforce-rider-history", id];

export function useRiderHistory(id: string | undefined, month: string) {
  return useQuery({
    queryKey: [...riderHistoryKey(id ?? ""), month],
    queryFn: () => riderDetailService.getHistory(id!, month),
    enabled: !!id,
    refetchInterval: 30_000,
  });
}

/** Invalidates every rider view an admin action can change. */
function useRiderInvalidate() {
  const queryClient = useQueryClient();
  return (id: string) => {
    queryClient.invalidateQueries({ queryKey: riderHistoryKey(id) });
    queryClient.invalidateQueries({ queryKey: key("rider") });
    queryClient.invalidateQueries({ queryKey: detailKey("rider", id) });
  };
}

export function useRiderAccountStatus(id: string) {
  const invalidate = useRiderInvalidate();
  return useMutation({
    mutationFn: ({ status, note }: { status: "ACTIVE" | "SUSPENDED" | "BLOCKED"; note?: string }) =>
      riderDetailService.setStatus(id, status, note),
    onSuccess: () => invalidate(id),
  });
}

export function useReviewRiderDocument(id: string) {
  const invalidate = useRiderInvalidate();
  return useMutation({
    mutationFn: ({ docId, action, reason }: { docId: string; action: "approve" | "reject"; reason?: string }) =>
      riderDetailService.reviewDocument(id, docId, action, reason),
    onSuccess: () => invalidate(id),
  });
}

export function useUpdateRiderProfile(id: string) {
  const invalidate = useRiderInvalidate();
  return useMutation({
    mutationFn: (input: RiderProfileInput) => riderDetailService.updateProfile(id, input),
    onSuccess: () => invalidate(id),
  });
}

export function useAdjustRiderEarnings(id: string) {
  const queryClient = useQueryClient();
  const invalidate = useRiderInvalidate();
  return useMutation({
    mutationFn: (input: RiderEarningsAdjustment) => riderDetailService.adjustEarnings(id, input),
    onSuccess: () => {
      invalidate(id);
      queryClient.invalidateQueries({ queryKey: ["workforce-earnings"] });
    },
  });
}

export function useAddRiderNote(id: string) {
  const invalidate = useRiderInvalidate();
  return useMutation({
    mutationFn: (note: string) => riderDetailService.addNote(id, note),
    onSuccess: () => invalidate(id),
  });
}

export function useWorkforceHubs(enabled: boolean) {
  return useQuery({
    queryKey: ["workforce-hubs"],
    queryFn: () => directoryService.listHubs(),
    enabled,
    staleTime: 60_000,
  });
}

function useHubInvalidate(kind: WorkerKind, id: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: key(kind) });
    queryClient.invalidateQueries({ queryKey: detailKey(kind, id) });
    queryClient.invalidateQueries({ queryKey: riderHistoryKey(id) });
    queryClient.invalidateQueries({ queryKey: ["workforce-picker-activity", id] });
  };
}

export function useSetWorkerHub(kind: WorkerKind, id: string) {
  const invalidate = useHubInvalidate(kind, id);
  return useMutation({
    mutationFn: (hubId: string) => directoryService.setHub(kind, id, hubId),
    onSuccess: invalidate,
  });
}

export function useDecideHubChange(kind: WorkerKind, id: string) {
  const invalidate = useHubInvalidate(kind, id);
  return useMutation({
    mutationFn: ({ decision, note }: { decision: "approve" | "reject"; note?: string }) =>
      directoryService.decideHubChange(kind, id, decision, note),
    onSuccess: invalidate,
  });
}

export function useSetPersonStatus(kind: WorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, tab, note }: { id: string; status: Badge; tab: string; note?: string }) =>
      directoryService.setStatus(kind, id, status, tab, note),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: key(kind) });
      queryClient.invalidateQueries({ queryKey: detailKey(kind, vars.id) });
      queryClient.invalidateQueries({ queryKey: kind === "rider" ? riderHistoryKey(vars.id) : ["workforce-picker-activity", vars.id] });
    },
  });
}

export function useLinkableHhdOperators(pickerId: string | undefined, q: string, enabled: boolean) {
  return useQuery({
    queryKey: ["workforce-hhd-operators", pickerId ?? "", q],
    queryFn: () => directoryService.listHhdOperators!(pickerId!, q || undefined),
    enabled: Boolean(enabled && pickerId && directoryService.listHhdOperators),
    staleTime: 15_000,
  });
}

export function useLinkPickerHhd(pickerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (hhdUserId: string) => directoryService.linkHhd!(pickerId, hhdUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: detailKey("picker", pickerId) });
      queryClient.invalidateQueries({ queryKey: ["workforce-picker-activity", pickerId] });
      queryClient.invalidateQueries({ queryKey: ["workforce-hhd-operators"] });
    },
  });
}

export function useUnlinkPickerHhd(pickerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => directoryService.unlinkHhd!(pickerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: detailKey("picker", pickerId) });
      queryClient.invalidateQueries({ queryKey: ["workforce-picker-activity", pickerId] });
      queryClient.invalidateQueries({ queryKey: ["workforce-hhd-operators"] });
    },
  });
}
