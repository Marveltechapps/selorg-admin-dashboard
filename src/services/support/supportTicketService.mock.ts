import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_RIDER_TICKETS, SEED_PICKER_TICKETS } from "@/services/support/seed";
import type { SupportAgent, SupportTicket, SupportWorkerKind } from "@/types/supportTicket";
import type { SupportTicketService } from "@/services/support/supportTicketService";

const MOCK_AGENTS: SupportAgent[] = [
  { id: "agent-arun", name: "Arun K.", email: "arun@selorg.test" },
  { id: "agent-divya", name: "Divya R.", email: "divya@selorg.test" },
];

const riderTable = createMockTable<SupportTicket>("selorg.support.rider", SEED_RIDER_TICKETS);
const pickerTable = createMockTable<SupportTicket>("selorg.support.picker", SEED_PICKER_TICKETS);

function tableFor(kind: SupportWorkerKind) {
  return kind === "rider" ? riderTable : pickerTable;
}

function update(kind: SupportWorkerKind, id: string, patch: Partial<SupportTicket>): SupportTicket {
  let updated: SupportTicket | undefined;
  tableFor(kind).update((rows) =>
    rows.map((t) => {
      if (t.id !== id) return t;
      updated = { ...t, ...patch };
      return updated;
    })
  );
  if (!updated) throw new MockApiError(`Ticket ${id} not found`);
  return updated;
}

export const mockSupportTicketService: SupportTicketService = {
  async list(kind) {
    await mockDelay();
    return tableFor(kind).all();
  },

  async get(kind, id) {
    await mockDelay(120);
    const ticket = tableFor(kind).all().find((t) => t.id === id);
    if (!ticket) throw new MockApiError(`Ticket ${id} not found`);
    return ticket;
  },

  async reply(kind, id, text, internal) {
    await mockDelay(260);
    const ticket = tableFor(kind).all().find((t) => t.id === id);
    if (!ticket) throw new MockApiError(`Ticket ${id} not found`);
    const message = { from: "Arun K.", text, time: "Just now", internal };
    return update(kind, id, { thread: [...ticket.thread, message] });
  },

  async assignAgent(kind, id, agentId) {
    await mockDelay(200);
    const agent = agentId ? MOCK_AGENTS.find((a) => a.id === agentId) : MOCK_AGENTS[0];
    if (!agent) throw new MockApiError("That user is not an active agent for this support queue");
    return update(kind, id, { agent: agent.name });
  },

  async setStatus(kind, id, status) {
    await mockDelay(200);
    return update(kind, id, { status });
  },

  async listAgents() {
    await mockDelay(120);
    return MOCK_AGENTS;
  },
};
