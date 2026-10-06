import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_CX_TICKETS } from "@/services/commerce/cxTicketSeed";
import type { CxTicket } from "@/types/commerce";
import type { CxTicketService } from "@/services/commerce/cxTicketService";

const MOCK_AGENTS = [
  { id: "agent-arjun", name: "Arjun P.", email: "arjun@selorg.test" },
  { id: "agent-meera", name: "Meera S.", email: "meera@selorg.test" },
];

const table = createMockTable<CxTicket>("selorg.commerce.support", SEED_CX_TICKETS);

function update(id: string, patch: Partial<CxTicket>): CxTicket {
  let updated: CxTicket | undefined;
  table.update((rows) =>
    rows.map((t) => {
      if (t.id !== id) return t;
      updated = { ...t, ...patch };
      return updated;
    })
  );
  if (!updated) throw new MockApiError(`Ticket ${id} not found`);
  return updated;
}

export const mockCxTicketService: CxTicketService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async reply(id, text) {
    await mockDelay(260);
    const ticket = table.all().find((t) => t.id === id);
    if (!ticket) throw new MockApiError(`Ticket ${id} not found`);
    const message = { from: "Arjun P.", text, time: "Just now", internal: false };
    return update(id, { thread: [...ticket.thread, message] });
  },

  async setStatus(id, status) {
    await mockDelay(200);
    return update(id, { status });
  },

  async assignAgent(id, agentId) {
    await mockDelay(200);
    const agent = MOCK_AGENTS.find((a) => a.id === agentId)?.name ?? "Arjun P.";
    return update(id, { agent });
  },

  async setPriority(id, priority) {
    await mockDelay(200);
    return update(id, { priority });
  },

  async listAgents() {
    await mockDelay(100);
    return MOCK_AGENTS;
  },

  async listWithCounts() {
    const tickets = await mockCxTicketService.list();
    return {
      tickets,
      counts: { total: tickets.length, open: 0, in_progress: 0, waiting_for_customer: 0, resolved: 0, closed: 0, escalated: 0 },
    };
  },

  async get(id) {
    await mockDelay();
    const ticket = table.all().find((t) => t.id === id);
    if (!ticket) throw new MockApiError(`Ticket ${id} not found`);
    return ticket;
  },

  async create(input) {
    await mockDelay(200);
    const ticket: CxTicket = {
      id: `TKT-${Date.now()}`,
      customer: input.customerName || input.customerPhone || "Unknown",
      order: input.orderNumber || "—",
      issue: input.subject,
      channel: input.channel || "Phone",
      agent: "Unassigned",
      age: "0m ago",
      status: { label: "Open", tone: "amber" },
      thread: [],
    };
    table.update((rows) => [ticket, ...rows]);
    return ticket;
  },

  async escalate(id) {
    await mockDelay(200);
    return update(id, { status: { label: "Escalated", tone: "red" } });
  },

  async refund() {
    await mockDelay(200);
  },
};
