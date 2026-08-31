import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_SYSTEM_USERS } from "@/services/system/usersSeed";
import type { SystemUser } from "@/types/system";
import type { UsersService } from "@/services/system/usersService";

const table = createMockTable<SystemUser>("selorg.system.users", SEED_SYSTEM_USERS);

export const mockUsersService: UsersService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async setActive(id, active) {
    await mockDelay(220);
    let updated: SystemUser | undefined;
    table.update((rows) =>
      rows.map((u) => {
        if (u.id !== id) return u;
        updated = {
          ...u,
          accountStatus: active ? "active" : "deactivated",
          status: active ? { label: "Active", tone: "green" } : { label: "Deactivated", tone: "grey" },
          flagged: false,
        };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`User ${id} not found`);
    return updated;
  },
};
