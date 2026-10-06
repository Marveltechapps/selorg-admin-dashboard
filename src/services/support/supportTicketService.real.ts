import { api } from "@/lib/apiClient";
import type { SupportTicket, TicketMessage } from "@/types/supportTicket";
import type { SupportTicketService } from "./supportTicketService";

const BASE = "/api/v1/admin/support/tickets";
const DONE = new Set(["resolved", "closed"]);

function statusBadge(raw: string, escalatedTo?: string): SupportTicket["status"] {
  if (escalatedTo && !DONE.has(raw)) return { label: "Escalated", tone: "red" };
  switch (raw) {
    case "open":                 return { label: "Open",              tone: "blue" };
    case "in_progress":          return { label: "Investigating",     tone: "amber" };
    case "waiting_for_customer": return { label: "Waiting on worker", tone: "amber" };
    case "resolved":             return { label: "Resolved",          tone: "green" };
    case "closed":               return { label: "Closed",            tone: "grey" };
    default:                     return { label: raw || "Open",       tone: "grey" };
  }
}

function priorityLabel(raw: string): string {
  switch (raw) {
    case "urgent": return "P1";
    case "high":   return "P2";
    case "medium": return "P3";
    case "low":    return "P4";
    default:       return raw || "P3";
  }
}

function ageLabel(createdAt: string | undefined): string {
  if (!createdAt) return "—";
  const mins = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function timeLabel(at: unknown): string {
  if (!at) return "";
  return new Date(String(at)).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalise(raw: any): SupportTicket {
  const person = String(raw.customerName ?? raw.person ?? "Unknown");
  const notes: any[] = Array.isArray(raw.notes) ? raw.notes : [];
  const isSystem = (n: any) => n.type === "status_change" || n.type === "assignment";
  const thread: TicketMessage[] = notes.map((n) => ({
    from: n.type === "customer_reply" ? person : String(n.authorName ?? "Agent"),
    text: String(n.content ?? ""),
    time: timeLabel(n.createdAt),
    internal: Boolean(n.isInternal) || n.type === "internal_note",
    system: isSystem(n),
  }));
  if (raw.description && !notes.some((n) => !isSystem(n))) {
    thread.unshift({ from: person, text: String(raw.description), time: timeLabel(raw.createdAt), internal: false });
  }

  return {
    id:       String(raw._id ?? raw.id ?? ""),
    person,
    issue:    String(raw.subject ?? raw.issue ?? "—"),
    context:  String(raw.ticketNumber || raw.orderNumber || "—"),
    priority: priorityLabel(String(raw.priority ?? "")),
    agent:    String(raw.assignedToName || "Unassigned"),
    age:      ageLabel(raw.createdAt),
    status:   statusBadge(String(raw.status ?? ""), raw.escalatedTo || undefined),
    thread,
  };
}

function unwrap(res: any): any {
  return res && typeof res === "object" && "data" in res && !Array.isArray(res) ? res.data : res;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export const realSupportTicketService: SupportTicketService = {
  async list(kind) {
    const res = await api.get<unknown>(BASE, { audience: kind, limit: 200 });
    const rows = unwrap(res);
    return (Array.isArray(rows) ? rows : []).map(normalise);
  },

  async get(_kind, id) {
    return normalise(unwrap(await api.get<unknown>(`${BASE}/${id}`)));
  },

  async reply(kind, id, text, internal) {
    await api.post<unknown>(`${BASE}/${id}/notes`, {
      content: text,
      type: internal ? "internal_note" : "agent_reply",
      isInternal: internal,
    });
    return realSupportTicketService.get(kind, id);
  },

  async assignAgent(kind, id, agentId) {
    await api.post<unknown>(`${BASE}/${id}/assign`, agentId ? { agent: agentId } : {});
    return realSupportTicketService.get(kind, id);
  },

  async listAgents(kind) {
    const rows = unwrap(await api.get<unknown>("/api/v1/admin/support/agents", { module: `${kind}-support` }));
    return (Array.isArray(rows) ? rows : []).map((a) => ({
      id: String(a.id ?? a._id ?? ""),
      name: String(a.name ?? ""),
      email: String(a.email ?? ""),
    }));
  },

  async setStatus(kind, id, status) {
    if (status.label === "Escalated") {
      await api.post<unknown>(`${BASE}/${id}/escalate`, {
        escalateTo: kind === "rider" ? "rider_ops" : "darkstore",
        reason: `${kind === "rider" ? "Rider" : "Picker"} support escalation`,
      });
    } else if (status.label === "Closed") {
      await api.post<unknown>(`${BASE}/${id}/close`, {});
    } else {
      const backend: Record<string, string> = {
        Open: "open",
        Investigating: "in_progress",
        "Waiting on worker": "waiting_for_customer",
        Resolved: "resolved",
      };
      const next = backend[status.label];
      if (!next) throw new Error(`Unsupported status "${status.label}"`);
      await api.patch<unknown>(`${BASE}/${id}`, { status: next });
    }
    return realSupportTicketService.get(kind, id);
  },
};
