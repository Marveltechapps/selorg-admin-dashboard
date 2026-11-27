import { api } from "@/lib/apiClient";

export interface PickerSlot {
  id: string;
  name: string;
  date: string | null;
  startTime: string;
  endTime: string;
  warehouseKey: string | null;
  capacity: number;
  bookedCount: number;
  basePay: number | null;
  hasIncentive: boolean;
  isSurge: boolean;
  status: "SCHEDULED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
}

export interface CreatePickerSlotInput {
  name: string;
  date: string;
  startTime: string;
  endTime: string;
  warehouseKey?: string;
  capacity: number;
  basePay?: number;
  hasIncentive?: boolean;
  isSurge?: boolean;
}

function extract(res: unknown): { shifts?: PickerSlot[] } | PickerSlot[] {
  const r = res as Record<string, unknown>;
  const data = r["data"] ?? res;
  if (Array.isArray(data)) return data as PickerSlot[];
  if (data && typeof data === "object") return data as { shifts?: PickerSlot[] };
  return [];
}

export const pickerSlotsService = {
  async list(date?: string, warehouseKey?: string): Promise<PickerSlot[]> {
    const params = new URLSearchParams();
    if (date) params.set("date", date);
    if (warehouseKey) params.set("warehouseKey", warehouseKey);
    const qs = params.toString();
    try {
      const res = await api.get<unknown>(`/api/v1/admin/picker/shifts${qs ? `?${qs}` : ""}`);
      const d = extract(res);
      if (Array.isArray(d)) return d;
      return Array.isArray(d.shifts) ? d.shifts : [];
    } catch {
      return [];
    }
  },

  async create(input: CreatePickerSlotInput): Promise<PickerSlot> {
    const res = await api.post<unknown>("/api/v1/admin/picker/shifts", input);
    return extract(res) as PickerSlot;
  },

  async update(id: string, patch: Partial<Pick<PickerSlot, "status" | "capacity" | "basePay">>): Promise<PickerSlot> {
    const res = await api.patch<unknown>(`/api/v1/admin/picker/shifts/${id}`, patch);
    return extract(res) as PickerSlot;
  },

  async cancel(id: string): Promise<void> {
    await api.delete(`/api/v1/admin/picker/shifts/${id}`);
  },
};
