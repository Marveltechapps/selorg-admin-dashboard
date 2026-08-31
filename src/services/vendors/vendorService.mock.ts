import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_VENDORS } from "@/services/vendors/seed";
import type { Vendor } from "@/types/vendor";
import type { VendorService } from "@/services/vendors/vendorService";

const table = createMockTable<Vendor>("selorg.vendors", SEED_VENDORS);

export const mockVendorService: VendorService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async setStatus(id, status) {
    await mockDelay(220);
    let updated: Vendor | undefined;
    table.update((rows) =>
      rows.map((v) => {
        if (v.id !== id) return v;
        updated = { ...v, status };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Vendor ${id} not found`);
    return updated;
  },
};
