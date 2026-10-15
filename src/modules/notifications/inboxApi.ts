import { api } from "@/lib/apiClient";

export type InboxSeverity = "INFO" | "SUCCESS" | "WARNING" | "ERROR" | "CRITICAL" | "ACTION_REQUIRED";
export type InboxPriority = "LOW" | "NORMAL" | "HIGH" | "CRITICAL";

export interface InboxNotification {
  id: string;
  eventType: string;
  category: string;
  title: string;
  message: string;
  severity: InboxSeverity;
  priority: InboxPriority;
  recipientUserId: string;
  recipientRole: string;
  module: string;
  entityType: string;
  entityId: string;
  orderId: string;
  storeId: string;
  warehouseId: string;
  zoneId: string;
  stallId: string;
  metadata: Record<string, unknown>;
  actionUrl: string;
  requiresAction: boolean;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  expiresAt: string;
  deliveryStatus: string;
  sourceService: string;
}

export interface InboxList {
  items: InboxNotification[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface InboxQuery {
  status?: string;
  category?: string;
  severity?: string;
  module?: string;
  eventType?: string;
  role?: string;
  q?: string;
  from?: string;
  to?: string;
  bucket?: string;
  page?: number;
  limit?: number;
}

export interface InboxPrefs {
  toast: boolean;
  sound: boolean;
  email: boolean;
  sms: boolean;
  push: boolean;
  whatsapp: boolean;
  categories: Record<string, boolean>;
}

const BASE = "/api/v1/admin/inbox";

export const inboxApi = {
  list(query: InboxQuery = {}): Promise<InboxList> {
    return api.get<InboxList>(BASE, query as Record<string, string | number | boolean | undefined>);
  },
  unreadCount(): Promise<{ count: number }> {
    return api.get<{ count: number }>(`${BASE}/unread-count`);
  },
  markRead(id: string): Promise<InboxNotification> {
    return api.patch<InboxNotification>(`${BASE}/${id}/read`);
  },
  markUnread(id: string): Promise<InboxNotification> {
    return api.patch<InboxNotification>(`${BASE}/${id}/unread`);
  },
  markAllRead(): Promise<{ updated: number }> {
    return api.patch<{ updated: number }>(`${BASE}/read-all`);
  },
  archive(id: string): Promise<{ archived: boolean }> {
    return api.delete<{ archived: boolean }>(`${BASE}/${id}`);
  },
  preferences(): Promise<InboxPrefs> {
    return api.get<InboxPrefs>(`${BASE}/preferences`);
  },
  savePreferences(prefs: Partial<InboxPrefs>): Promise<InboxPrefs> {
    return api.put<InboxPrefs>(`${BASE}/preferences`, prefs);
  },
};
