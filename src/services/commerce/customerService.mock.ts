import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_CUSTOMERS } from "@/services/commerce/customerSeed";
import type { Customer } from "@/types/commerce";
import type { CustomerService } from "@/services/commerce/customerService";

const table = createMockTable<Customer>("selorg.commerce.customers", SEED_CUSTOMERS);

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
};
