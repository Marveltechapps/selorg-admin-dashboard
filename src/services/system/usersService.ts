import type { SystemUser } from "@/types/system";

export interface UsersService {
  list(): Promise<SystemUser[]>;
  /** Deactivates or reactivates an admin user — the one real mutation on the directory. */
  setActive(id: string, active: boolean): Promise<SystemUser>;
}
