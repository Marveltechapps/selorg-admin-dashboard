import { api } from "@/lib/apiClient";
import type { CxTicket, CxTicketCounts, CxTicketMessage } from "@/types/commerce";
import type { Badge } from "@/types/common";
import type { CxTicketService } from "./cxTicketService";

const DONE_STATUSES = new Set(["resolved", "closed"]);
const PLACEHOLDER_EMAIL = "no-email@selorg.internal";

function statusBadge(raw: string, escalatedTo?: string): Badge {
  const s = raw.toLowerCase();
  if (escalatedTo && !DONE_STATUSES.has(s)) return { label: "Escalated", tone: "red" };
  switch (s) {
    case "open":                 return { label: "Open",                tone: "amber" };
    case "in_progress":          return { label: "In progress",         tone: "blue" };
    case "waiting_for_customer": return { label: "Waiting on customer", tone: "amber" };
    case "resolved":             return { label: "Resolved",            tone: "green" };
    case "closed":               return { label: "Closed",              tone: "grey" };
    default:                     return { label: raw || "Open",         tone: "amber" };
  }
}

function ageLabel(createdAt: unknown): string {
  if (!createdAt) return "—";
  const diff = Date.now() - new Date(String(createdAt)).getTime();
  const mins = Math.max(0, Math.floor(diff / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function timeLabel(at: unknown): string {
  if (!at) return "";
  return new Date(String(at)).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function channelLabel(raw: unknown): string {
  const map: Record<string, string> = {
    email: "Email", chat: "Chat", phone: "Phone",
    in_app: "In-App", customer_app: "App", rider_app: "Rider App",
  };
  return map[String(raw ?? "")] ?? String(raw ?? "App");
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalise(raw: any): CxTicket {
  const status = statusBadge(String(raw.status ?? "open"), raw.escalatedTo || undefined);
  const notes: any[] = Array.isArray(raw.notes) ? raw.notes : [];
  const toMessage = (n: any): CxTicketMessage => ({
    from: n.type === "customer_reply" ? String(raw.customerName ?? "Customer") : String(n.authorName ?? "Agent"),
    text: String(n.content ?? ""),
    time: timeLabel(n.createdAt),
    internal: Boolean(n.isInternal),
  });
  const isActivity = (n: any) => n.type === "status_change" || n.type === "assignment";

  const thread = notes.length
    ? notes.filter((n) => !isActivity(n)).map(toMessage)
    : raw.description
      ? [{ from: String(raw.customerName ?? "Customer"), text: String(raw.description), time: timeLabel(raw.createdAt), internal: false }]
      : [];

  return {
    id:            String(raw._id ?? raw.id ?? ""),
    ticketNumber:  String(raw.ticketNumber ?? ""),
    customer:      String(raw.customerName || raw.customerPhone || "Unknown"),
    customerPhone: String(raw.customerPhone ?? ""),
    customerEmail: raw.customerEmail && raw.customerEmail !== PLACEHOLDER_EMAIL ? String(raw.customerEmail) : "",
    order:         String(raw.order?.orderNumber || raw.orderNumber || "—"),
    issue:         String(raw.subject ?? ""),
    description:   String(raw.description ?? ""),
    channel:       channelLabel(raw.channel),
    agent:         String(raw.assignedToName || "Unassigned"),
    age:           ageLabel(raw.createdAt),
    createdAt:     raw.createdAt ? String(raw.createdAt) : undefined,
    priority:      String(raw.priority ?? "medium"),
    category:      String(raw.category ?? ""),
    escalatedTo:   String(raw.escalatedTo ?? ""),
    escalationReason: String(raw.escalationType ?? ""),
    status,
    thread,
    activity:      notes.filter(isActivity).map(toMessage),
    linkedOrder:   raw.order
      ? {
          id: String(raw.order._id),
          orderNumber: String(raw.order.orderNumber ?? ""),
          status: String(raw.order.status ?? ""),
          paymentStatus: String(raw.order.paymentStatus ?? ""),
          paymentMethod: String(raw.order.paymentMethod ?? ""),
          totalBill: Number(raw.order.totalBill ?? 0),
          refundAmount: Number(raw.order.refundAmount ?? 0),
        }
      : raw.order === null ? null : undefined,
    refund: raw.refund
      ? { id: String(raw.refund._id), amount: Number(raw.refund.amount ?? 0), status: String(raw.refund.status ?? ""), refundMethod: String(raw.refund.refundMethod ?? "") }
      : raw.refund === null ? null : undefined,
  };
}

const EMPTY_COUNTS: CxTicketCounts = { total: 0, open: 0, in_progress: 0, waiting_for_customer: 0, resolved: 0, closed: 0, escalated: 0 };

const BACKEND_STATUS: Record<string, string> = {
  "Open": "open",
  "In progress": "in_progress",
  "Waiting on customer": "waiting_for_customer",
  "Resolved": "resolved",
  "Closed": "closed",
};

interface TicketBoard {
  tickets: any[];
  counts: Record<string, number>;
  meta?: { total?: number };
}

async function fetchBoard(extra: Record<string, string> = {}): Promise<TicketBoard> {
  const res = await api.get<any>("/api/v1/admin/support/tickets", {
    audience: "customer",
    limit: 200,
    shape: "wrapped",
    ...extra,
  });
  if (res && Array.isArray(res.tickets)) {
    return { tickets: res.tickets, counts: res.counts ?? {}, meta: res.meta };
  }
  const tickets = Array.isArray(res) ? res : ((res?.data ?? res?.list ?? []) as any[]);
  return { tickets, counts: {} };
}

function countsFrom(board: TicketBoard, escalatedTotal: number): CxTicketCounts {
  const c = board.counts;
  if (!Object.keys(c).length) {
    const tickets = board.tickets.map(normalise);
    const counts: CxTicketCounts = { ...EMPTY_COUNTS, total: tickets.length };
    for (const t of tickets) {
      if (t.status.label === "Escalated") counts.escalated += 1;
      const key = BACKEND_STATUS[t.status.label] as keyof CxTicketCounts | undefined;
      if (key) counts[key] += 1;
    }
    return counts;
  }
  return {
    total: Number(c.total ?? 0),
    open: Number(c.open ?? 0),
    in_progress: Number(c.in_progress ?? 0),
    waiting_for_customer: Number(c.waiting_for_customer ?? 0),
    resolved: Number(c.resolved ?? 0),
    closed: Number(c.closed ?? 0),
    escalated: Number(c.escalated ?? escalatedTotal),
  };
}

export const realCxTicketService: CxTicketService = {
  async list() {
    return (await fetchBoard()).tickets.map(normalise);
  },

  async listWithCounts() {
    const [board, escalated] = await Promise.all([
      fetchBoard(),
      fetchBoard({ status: "escalated" }),
    ]);
    const byId = new Map<string, any>();
    for (const raw of [...board.tickets, ...escalated.tickets]) {
      const id = String(raw?._id ?? raw?.id ?? "");
      if (id) byId.set(id, raw);
    }
    return {
      tickets: [...byId.values()].map(normalise),
      counts: countsFrom(board, Number(escalated.meta?.total ?? escalated.tickets.length)),
    };
  },

  async get(id) {
    return normalise(await api.get<any>(`/api/v1/admin/support/tickets/${id}`));
  },

  async create(input) {
    return normalise(await api.post<any>("/api/v1/admin/support/tickets", input));
  },

  async reply(id, text, internal = false) {
    await api.post<unknown>(`/api/v1/admin/support/tickets/${id}/notes`, {
      content: text,
      type: internal ? "internal_note" : "agent_reply",
      isInternal: internal,
    });
    return realCxTicketService.get(id);
  },

  async setStatus(id, status) {
    const backendStatus = BACKEND_STATUS[status.label];
    if (!backendStatus) throw new Error(`Unsupported status "${status.label}"`);
    return normalise(await api.patch<any>(`/api/v1/admin/support/tickets/${id}`, { status: backendStatus }));
  },

  async assignAgent(id, agentId) {
    return normalise(await api.post<any>(`/api/v1/admin/support/tickets/${id}/assign`, agentId ? { agent: agentId } : {}));
  },

  async setPriority(id, priority) {
    return normalise(await api.patch<any>(`/api/v1/admin/support/tickets/${id}`, { priority }));
  },

  async listAgents() {
    const res = await api.get<any>("/api/v1/admin/support/agents");
    return (Array.isArray(res) ? res : res?.data ?? []) as Array<{ id: string; name: string; email: string }>;
  },

  async escalate(id, escalateTo, reason) {
    return normalise(await api.post<any>(`/api/v1/admin/support/tickets/${id}/escalate`, { escalateTo, reason }));
  },

  async refund(id, input) {
    await api.post<unknown>(`/api/v1/admin/support/tickets/${id}/refund`, input);
  },
};
/* eslint-enable @typescript-eslint/no-explicit-any */
