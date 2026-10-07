import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_CUSTOMERS } from "@/services/commerce/customerSeed";
import type { Customer } from "@/types/commerce";
import type { CustomerNote, CustomerService, NewCustomerInput } from "@/services/commerce/customerService";

const table = createMockTable<Customer>("selorg.commerce.customers", SEED_CUSTOMERS);
const notes = new Map<string, CustomerNote[]>();

export const mockCustomerService: CustomerService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async creditWallet(id, amount) {
    await mockDelay(240);
    let updated: Customer | undefined;
    table.update((rows) =>
      rows.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, walletBalance: c.walletBalance + amount };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Customer ${id} not found`);
    return updated;
  },

  async setStatus(id, status) {
    await mockDelay(220);
    let updated: Customer | undefined;
    table.update((rows) =>
      rows.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, status };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Customer ${id} not found`);
    return updated;
  },

  async updateProfile(id, input) {
    await mockDelay(220);
    let updated: Customer | undefined;
    table.update((rows) =>
      rows.map((c) => {
        if (c.id !== id) return c;
        updated = {
          ...c,
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.email !== undefined ? { email: input.email } : {}),
          ...(input.phoneNumber !== undefined ? { phone: input.phoneNumber } : {}),
        };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Customer ${id} not found`);
    return updated;
  },

  async listNotes(id) {
    await mockDelay(120);
    return notes.get(id) ?? [];
  },

  async addNote(id, note) {
    await mockDelay(160);
    const created: CustomerNote = { id: `note-${Date.now()}`, note, author: "You", createdAt: new Date().toISOString() };
    notes.set(id, [created, ...(notes.get(id) ?? [])]);
    return created;
  },

  async listWalletTransactions() {
    await mockDelay(120);
    return [];
  },

  async create(input: NewCustomerInput): Promise<Customer> {
    await mockDelay(300);
    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: input.name,
      phone: input.phoneNumber ?? "—",
      orders: "0",
      totalSpend: "₹0",
      lastOrder: "Never",
      walletBalance: 0,
      tickets: "0",
      status: { label: "Active", tone: "green" },
    };
    table.update((rows) => [...rows, newCustomer]);
    return newCustomer;
  },
};
