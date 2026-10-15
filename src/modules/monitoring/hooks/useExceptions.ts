import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { exceptionsService } from "@/services/monitoring";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import type { EscalationTarget, ExceptionResolution } from "@/types/monitoring";

const KEY = ["monitoring-exceptions"];

export function useExceptions() {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: KEY,
    queryFn: () => exceptionsService.list(),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

export function useExceptionOwners(enabled = true) {
  return useQuery({
    queryKey: [...KEY, "owners"],
    queryFn: () => exceptionsService.owners(),
    enabled,
    staleTime: 60_000,
  });
}

function useExceptionMutation<V>(fn: (vars: V) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY, exact: true }),
  });
}

export const useAcknowledgeException = () =>
  useExceptionMutation(({ id, note }: { id: string; note?: string }) => exceptionsService.acknowledge(id, note));

export const useAssignException = () =>
  useExceptionMutation(({ id, ownerId }: { id: string; ownerId: string }) => exceptionsService.assignOwner(id, ownerId));

export const useResolveException = () =>
  useExceptionMutation(({ id, resolution, note }: { id: string; resolution: ExceptionResolution; note: string }) =>
    exceptionsService.resolve(id, resolution, note)
  );

export const useEscalateException = () =>
  useExceptionMutation(({ id, escalateTo, reason }: { id: string; escalateTo: EscalationTarget; reason: string }) =>
    exceptionsService.escalate(id, escalateTo, reason)
  );
