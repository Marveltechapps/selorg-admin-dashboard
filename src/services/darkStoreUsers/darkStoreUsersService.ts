import { api } from "@/lib/apiClient";

export type DarkStoreRole = "manager" | "picker" | "delivery_boy";
export type DarkStoreShift = "morning" | "afternoon" | "evening" | "night" | "full_day";

export interface DarkStoreStaff {
  _id: string;
  darkStoreId: string;
  darkStoreName?: string | null;
  darkStoreCode?: string | null;
  name: string;
  email: string;
  phone: string;
  role: DarkStoreRole;
  shift: DarkStoreShift;
  isActive: boolean;
  online?: boolean;
  onBreak?: boolean;
  createdAt: string;
}

export interface LiveStorePerson {
  id: string;
  name: string;
  role: "manager" | "picker" | "rider";
  source: "login" | "store_staff" | "picker_app" | "handheld";
  contact: string;
  shift: string | null;
  active: boolean;
  online: boolean;
  onBreak: boolean;
  darkStoreId: string;
  darkStoreName: string;
  darkStoreCode: string;
}

export interface CreateDarkStoreStaffPayload {
  darkStoreId: string;
  name: string;
  email: string;
  phone?: string;
  role: DarkStoreRole;
  shift: DarkStoreShift;
  isActive?: boolean;
}

const BASE = "/api/v1/admin/darkstore-users";

export const darkStoreUsersService = {
  async list(darkStoreId?: string): Promise<{ items: DarkStoreStaff[]; total: number; live: LiveStorePerson[] }> {
    const params = new URLSearchParams({ limit: "100" });
    if (darkStoreId) params.set("darkStoreId", darkStoreId);
    return api.get<{ items: DarkStoreStaff[]; total: number; live: LiveStorePerson[] }>(`${BASE}?${params.toString()}`);
  },

  async create(payload: CreateDarkStoreStaffPayload): Promise<DarkStoreStaff> {
    return api.post<DarkStoreStaff>(BASE, payload);
  },

  async update(id: string, payload: Partial<CreateDarkStoreStaffPayload> & { isActive?: boolean }): Promise<DarkStoreStaff> {
    return api.put<DarkStoreStaff>(`${BASE}/${id}`, payload);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`${BASE}/${id}`);
  },
};
