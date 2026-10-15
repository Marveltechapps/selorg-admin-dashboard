import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supportTicketService } from "@/services/support";
import { workerChatService } from "@/services/support/workerChatService";
import type { SupportTicket, SupportWorkerKind } from "@/types/supportTicket";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";

const key = (kind: SupportWorkerKind) => ["support-tickets", kind];
const chatKey = (kind: SupportWorkerKind) => ["worker-chats", kind];

export function useSupportTickets(kind: SupportWorkerKind) {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: key(kind),
    queryFn: () => supportTicketService.list(kind),
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

export function useSupportTicket(kind: SupportWorkerKind, id: string | undefined) {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: [...key(kind), "detail", id],
    queryFn: () => supportTicketService.get(kind, id!),
    enabled: !!id,
    staleTime: 0,
    refetchInterval: connected ? 15_000 : 8_000,
  });
}

export function useReplyToTicket(kind: SupportWorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, text, internal }: { id: string; text: string; internal: boolean }) =>
      supportTicketService.reply(kind, id, text, internal),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(kind) }),
  });
}

export function useAssignAgent(kind: SupportWorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, agent }: { id: string; agent: string }) => supportTicketService.assignAgent(kind, id, agent),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(kind) }),
  });
}

export function useSupportAgents(kind: SupportWorkerKind, enabled: boolean) {
  return useQuery({
    queryKey: ["support-agents", kind],
    queryFn: () => supportTicketService.listAgents(kind),
    enabled,
    staleTime: 60_000,
  });
}

export function useSetTicketStatus(kind: SupportWorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: SupportTicket["status"] }) =>
      supportTicketService.setStatus(kind, id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(kind) }),
  });
}

export function useWorkerChats(kind: SupportWorkerKind, enabled = true) {
  return useQuery({
    queryKey: chatKey(kind),
    queryFn: () => workerChatService.list(kind),
    refetchInterval: 8_000,
    enabled,
  });
}

export function useWorkerChat(kind: SupportWorkerKind, id: string | undefined) {
  return useQuery({
    queryKey: [...chatKey(kind), "thread", id],
    queryFn: () => workerChatService.get(kind, id!),
    enabled: !!id,
    refetchInterval: 4_000,
  });
}

export function useSendWorkerChat(kind: SupportWorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) =>
      workerChatService.send(kind, id, text, `admin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKey(kind) }),
  });
}

export function useMarkWorkerChatRead(kind: SupportWorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workerChatService.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKey(kind) }),
  });
}

export function useSetWorkerChatStatus(kind: SupportWorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: "open" | "resolved" }) => workerChatService.setStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKey(kind) }),
  });
}
