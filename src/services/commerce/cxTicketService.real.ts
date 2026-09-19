import { api } from "@/lib/apiClient";
import type { CxTicket } from "@/types/commerce";
import type { Badge } from "@/types/common";
import type { CxTicketService } from "./cxTicketService";
import { SEED_CX_TICKETS } from "./cxTicketSeed";

// Maps backend status strings → frontend badge shape
function statusBadge(raw: unknown): Badge {
  if (typeof raw === "object" && raw !== null && "label" in (raw as object)) return raw as Badge;
  switch (String(raw ?? "").toLowerCase()) {
    case "open":                  return { label: "Open",                 tone: "amber" };
    case "in_progress":           return { label: "In progress",          tone: "blue" };
    case "waiting_for_customer":  return { label: "Waiting on customer",  tone: "amber" };
    case "resolved":              return { label: "Resolved",             tone: "green" };
    case "closed":                return { label: "Closed",               tone: "grey" };
    case "escalated":             return { label: "Escalated",            tone: "red" };
    default:                      return { label: String(raw ?? "Open"),  tone: "amber" };
  }
}

function ageLabel(createdAt: unknown): string {
  if (!createdAt) return "—";
  const diff = Date.now() - new Date(String(createdAt)).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function channelLabel(raw: unknown): string {
  const map: Record<string, string> = {
    email: "Email", chat: "Chat", phone: "Phone",
    in_app: "In-App", customer_app: "App", rider_app: "Rider App",
  };
  return map[String(raw ?? "")] ?? String(raw ?? "App");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalise(raw: any): CxTicket {
  return {
    id:       String(raw.ticketNumber ?? raw.id ?? raw._id ?? ""),
    customer: String(raw.customerName ?? raw.customer ?? "Unknown"),
    order:    String(raw.orderNumber ?? raw.order ?? raw.orderId ?? "—"),
    issue:    String(raw.subject ?? raw.issue ?? raw.description ?? ""),
    channel:  channelLabel(raw.channel),
    agent:    String(raw.assignedToName ?? raw.agent ?? raw.assignedTo ?? "Unassigned"),
    age:      ageLabel(raw.createdAt) || String(raw.age ?? "—"),
    status:   statusBadge(raw.status),
    thread:   Array.isArray(raw.thread)
                ? raw.thread
                : Array.isArray(raw.notes)
                  ? raw.notes.map((n: Record<string, unknown>) => ({
                      from:     String(n.authorName ?? n.from ?? "Agent"),
                      text:     String(n.content ?? n.text ?? ""),
                      time:     ageLabel(n.createdAt) || String(n.time ?? ""),
                      internal: Boolean(n.type === "internal" || n.internal),
                    }))
                  : [{ from: String(raw.customerName ?? "Customer"), text: String(raw.description ?? raw.subject ?? ""), time: ageLabel(raw.createdAt), internal: false }],
  };
}

export const realCxTicketService: CxTicketService = {
  async list(): Promise<CxTicket[]> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await api.get<any>("/api/v1/admin/support/tickets?limit=100");
      const raw: unknown[] = Array.isArray(res) ? res
        : res.data ?? res.list ?? res.tickets ?? [];
      if (raw.length > 0) return raw.map(normalise);
    } catch { /* fall through */ }
    return SEED_CX_TICKETS;
  },

  async reply(id: string, text: string): Promise<CxTicket> {
    try {
      // id here is ticketNumber — look up _id first via the list, or post by ticketNumber
      const res = await api.post<unknown>(`/api/v1/admin/support/tickets/${id}/notes`, { content: text, type: "reply" });
      return normalise(res);
    } catch {
      return SEED_CX_TICKETS.find((t) => t.id === id) ?? SEED_CX_TICKETS[0];
    }
  },

  async setStatus(id: string, status: Badge): Promise<CxTicket> {
    const backendStatus: Record<string, string> = {
      "Open": "open", "In progress": "in_progress",
      "Resolved": "resolved", "Closed": "closed", "Escalated": "escalated",
    };
    try {
      const res = await api.patch<unknown>(`/api/v1/admin/support/tickets/${id}`, {
        status: backendStatus[status.label] ?? "open",
      });
      return normalise(res);
    } catch {
      return SEED_CX_TICKETS.find((t) => t.id === id) ?? SEED_CX_TICKETS[0];
    }
  },

  async assignAgent(id: string, agent: string): Promise<CxTicket> {
    try {
      const res = await api.post<unknown>(`/api/v1/admin/support/tickets/${id}/assign`, { agentName: agent });
      return normalise(res);
    } catch {
      return SEED_CX_TICKETS.find((t) => t.id === id) ?? SEED_CX_TICKETS[0];
    }
  },
};
