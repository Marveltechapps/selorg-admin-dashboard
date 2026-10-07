import { api } from "@/lib/apiClient";
import type { SupportWorkerKind } from "@/types/supportTicket";

const BASE = "/api/v1/admin/support-chat/conversations";
const ORDER_CHAT = "/api/v1/admin/order-chat";

export interface WorkerConversation {
  id: string;
  workerId: string;
  name: string;
  phone: string;
  status: "open" | "resolved";
  lastMessage: string;
  lastMessageAt: string | null;
  unread: number;
}

export interface WorkerChatMessage {
  id: string;
  fromWorker: boolean;
  sender: string;
  text: string;
  at: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function toConversation(raw: any): WorkerConversation {
  return {
    id: String(raw.conversationId),
    workerId: String(raw.riderId ?? ""),
    name: String(raw.riderName || "Unknown"),
    phone: String(raw.riderPhone ?? ""),
    status: raw.status === "resolved" ? "resolved" : "open",
    lastMessage: String(raw.lastMessage ?? ""),
    lastMessageAt: raw.lastMessageAt ? String(raw.lastMessageAt) : null,
    unread: Number(raw.adminUnreadCount ?? 0),
  };
}

function toMessage(raw: any): WorkerChatMessage {
  return {
    id: String(raw.messageId),
    fromWorker: raw.senderType === "rider",
    sender: String(raw.senderName || (raw.senderType === "rider" ? "Worker" : "Support")),
    text: String(raw.body ?? ""),
    at: String(raw.createdAt ?? ""),
  };
}

export const workerChatService = {
  async list(kind: SupportWorkerKind): Promise<WorkerConversation[]> {
    if (kind === "rider") {
      const res = await api.get<{ conversations?: any[] }>(`${ORDER_CHAT}/conversations`);
      return (res?.conversations ?? []).filter(Boolean).map(toConversation);
    }
    const res = await api.get<{ conversations?: any[] }>(BASE, { role: kind });
    return (res?.conversations ?? []).filter(Boolean).map(toConversation);
  },

  async get(kind: SupportWorkerKind, id: string): Promise<{ conversation: WorkerConversation; messages: WorkerChatMessage[] }> {
    if (kind === "rider") {
      const res = await api.get<{ conversation: any; messages?: any[] }>(`${ORDER_CHAT}/orders/${id}`);
      return { conversation: toConversation(res.conversation), messages: (res.messages ?? []).map(toMessage) };
    }
    const res = await api.get<{ conversation: any; messages?: any[] }>(`${BASE}/${id}`, { limit: 100 });
    return { conversation: toConversation(res.conversation), messages: (res.messages ?? []).map(toMessage) };
  },

  async send(kind: SupportWorkerKind, id: string, text: string, clientMessageId: string): Promise<void> {
    if (kind === "rider") {
      await api.post<unknown>(`${ORDER_CHAT}/orders/${id}/messages`, { body: text, clientMessageId });
      return;
    }
    await api.post<unknown>(`${BASE}/${id}/messages`, { body: text, clientMessageId });
  },

  async markRead(id: string): Promise<void> {
    await api.post<unknown>(`${BASE}/${id}/read`, {});
  },

  async setStatus(id: string, status: "open" | "resolved"): Promise<void> {
    await api.patch<unknown>(`${BASE}/${id}/status`, { status });
  },
};
/* eslint-enable @typescript-eslint/no-explicit-any */
