import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cxTicketService } from "@/services/commerce";
import type { Badge } from "@/types/common";
import type { CxTicketCreateInput, CxTicketRefundInput } from "@/types/commerce";

const KEY = ["commerce-support-tickets"];
const DETAIL_KEY = ["commerce-support-ticket"];

export function useCxTickets(live = false) {
  return useQuery({
    queryKey: KEY,
    queryFn: () => cxTicketService.listWithCounts(),
    refetchInterval: live ? 8_000 : 30_000,
  });
}

export function useCxTicket(id: string | undefined, live = false) {
  return useQuery({
    queryKey: [...DETAIL_KEY, id],
    queryFn: () => cxTicketService.get(id!),
    enabled: !!id,
    refetchInterval: live ? 4_000 : 15_000,
  });
}

function useInvalidateTickets() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: KEY });
    queryClient.invalidateQueries({ queryKey: DETAIL_KEY });
  };
}

export function useCreateCxTicket() {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: (input: CxTicketCreateInput) => cxTicketService.create(input),
    onSuccess: invalidate,
  });
}

export function useReplyToCxTicket() {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: ({ id, text, internal }: { id: string; text: string; internal?: boolean }) => cxTicketService.reply(id, text, internal),
    onSuccess: invalidate,
  });
}

export function useSetCxTicketStatus() {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Badge }) => cxTicketService.setStatus(id, status),
    onSuccess: invalidate,
  });
}

export function useAssignCxAgent() {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: ({ id, agent }: { id: string; agent: string }) => cxTicketService.assignAgent(id, agent),
    onSuccess: invalidate,
  });
}

export function useSetCxTicketPriority() {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: ({ id, priority }: { id: string; priority: string }) => cxTicketService.setPriority(id, priority),
    onSuccess: invalidate,
  });
}

export function useSupportAgents(enabled: boolean) {
  return useQuery({
    queryKey: ["commerce-support-agents"],
    queryFn: () => cxTicketService.listAgents(),
    enabled,
    staleTime: 5 * 60_000,
  });
}

export function useEscalateCxTicket() {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: ({ id, escalateTo, reason }: { id: string; escalateTo: string; reason?: string }) => cxTicketService.escalate(id, escalateTo, reason),
    onSuccess: invalidate,
  });
}

export function useRefundCxTicket() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CxTicketRefundInput }) => cxTicketService.refund(id, input),
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["finance-refunds"] });
      queryClient.invalidateQueries({ queryKey: ["finance-refunds-summary"] });
    },
  });
}
