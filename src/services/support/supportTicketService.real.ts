import { api } from "@/lib/apiClient";
import type { SupportTicket, SupportWorkerKind, TicketMessage } from "@/types/supportTicket";
import type { SupportTicketService } from "./supportTicketService";

function channelFilter(kind: SupportWorkerKind): string {
  if (kind === "rider" || kind === "picker") return "?channel=rider_app";
  return "";
}

function statusBadge(raw: string): { label: string; tone: "green" | "amber" | "red" | "blue" | "grey" } {
  switch (raw) {
    case "open":              return { label: "Open",                tone: "blue" };
    case "in_progress":       return { label: "Investigating",       tone: "amber" };
    case "waiting_for_customer": return { label: "Waiting on worker", tone: "amber" };
    case "resolved":          return { label: "Resolved",            tone: "green" };
    case "closed":            return { label: "Closed",              tone: "grey" };
    case "escalated":         return { label: "Escalated",           tone: "red" };
    default:                  return { label: raw ?? "Unknown",      tone: "grey" };
  }
}

function priorityLabel(raw: string): string {
  switch (raw) {
    case "urgent": return "P1";
    case "high":   return "P2";
    case "medium": return "P3";
    case "low":    return "P4";
    default:       return raw ?? "P3";
  }
}

function ageLabel(createdAt: string | undefined): string {
  if (!createdAt) return "—";
  const diff = Date.now() - new Date(createdAt).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalise(raw: any): SupportTicket {
  const thread: TicketMessage[] = (raw.notes ?? raw.thread ?? []).map((n: any) => ({
    from:     n.authorName ?? n.from ?? (n.isInternal ? "Agent" : raw.customerName ?? "Customer"),
    text:     n.content ?? n.text ?? "",
    time:     n.createdAt ? new Date(n.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "",
    internal: n.type === "internal_note" || n.internal === true,
  }));

  return {
    id:       String(raw._id ?? raw.id ?? ""),
    person:   raw.customerName ?? raw.person ?? "Unknown",
    issue:    raw.subject ?? raw.issue ?? "—",
    context:  raw.orderNumber ?? raw.context ?? "—",
    priority: priorityLabel(raw.priority ?? ""),
    agent:    raw.assignedToName ?? raw.assignedTo ?? raw.agent ?? "Unassigned",
    age:      ageLabel(raw.createdAt),
    status:   statusBadge(raw.status ?? ""),
    thread,
  };
}

function extract(res: unknown): SupportTicket[] {
  const rows = Array.isArray(res)
    ? res
    : ((res as any)["data"] ?? (res as any)["list"] ?? (res as any)["tickets"] ?? []);
  return (rows as any[]).map(normalise);
}

export const realSupportTicketService: SupportTicketService = {
  async list(kind: SupportWorkerKind): Promise<SupportTicket[]> {
    try {
      const res = await api.get<unknown>(`/api/v1/admin/support/tickets${channelFilter(kind)}`);
      return extract(res);
    } catch {
      return [];
    }
  },

  async reply(_kind: SupportWorkerKind, id: string, text: string, internal: boolean): Promise<SupportTicket> {
    return api.post<SupportTicket>(`/api/v1/admin/support/tickets/${id}/notes`, { text, internal });
  },

  async assignAgent(_kind: SupportWorkerKind, id: string, agent: string): Promise<SupportTicket> {
    return api.post<SupportTicket>(`/api/v1/admin/support/tickets/${id}/assign`, { agent });
  },

  async setStatus(_kind: SupportWorkerKind, id: string, status: SupportTicket["status"]): Promise<SupportTicket> {
    return api.patch<SupportTicket>(`/api/v1/admin/support/tickets/${id}`, { status });
  },
};
