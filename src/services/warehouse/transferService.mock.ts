import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_TRANSFERS } from "@/services/warehouse/transferSeed";
import { nextTransferStatus } from "@/services/warehouse/transferStatus";
import type { Transfer } from "@/types/warehouse";
import type { TransferService } from "@/services/warehouse/transferService";

const table = createMockTable<Transfer>("selorg.warehouse.transfers", SEED_TRANSFERS);

export const mockTransferService: TransferService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async advance(id) {
    await mockDelay(220);
    const current = table.all().find((t) => t.id === id);
    if (!current) throw new MockApiError(`Transfer ${id} not found`);
    const next = nextTransferStatus(current.status.label);
    if (!next) return current;
    let updated: Transfer | undefined;
    table.update((rows) =>
      rows.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, status: next };
        return updated;
      })
    );
    return updated ?? current;
  },
};
