import { api } from "@/lib/apiClient";

export interface DarkStoreOption {
  id: string;
  code: string;
  name: string;
  city: string;
  areaName: string;
}

export interface StallManagerSummary {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: "active" | "inactive";
}

export interface ContainerStallRow {
  id: string;
  code: string;
  name: string;
  address: string;
  status: "planned" | "setup_pending" | "active" | "temporarily_closed" | "maintenance" | "inactive";
  darkStoreId: string;
  darkStoreCode: string;
  darkStoreName: string;
  areaName: string;
  manager: StallManagerSummary | null;
}

export interface StallManagerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: "active" | "inactive";
  stallId: string;
  stallCode: string;
  stallName: string;
  darkStoreId: string;
  darkStoreName: string;
  areaName: string;
  stalls: { id: string; code: string; name: string; status: ContainerStallRow["status"]; areaName: string }[];
  updatedAt?: string;
}

export interface IssuedCredentials {
  email: string;
  password: string;
}

export interface StallRecord {
  id: string;
  customerName: string;
  phone: string;
  locality: string;
  appDownloaded: boolean;
  orderPlaced: boolean;
  notes: string;
  stallId: string;
  stallCode: string;
  stallName: string;
  darkStoreId: string;
  darkStoreCode: string;
  darkStoreName: string;
  areaName: string;
  managerName: string;
  managerEmail: string;
  recordedAt: string;
}

export interface StallBreakdown {
  stallId: string;
  stallName: string;
  stallCode: string;
  darkStoreName: string;
  areaName: string;
  total: number;
  appDownloaded: number;
  orderPlaced: number;
}

export interface StallRecordsResponse {
  summary: { total: number; appDownloaded: number; orderPlaced: number };
  byStall: StallBreakdown[];
  records: StallRecord[];
}

export interface AreaStallStat {
  id: string;
  code: string;
  name: string;
  status: "active" | "inactive";
  canRecord?: boolean;
  total: number;
  appDownloaded: number;
  orderPlaced: number;
}

export interface MyStallDashboard {
  manager: { name: string; email: string; phone: string };
  area?: {
    darkStoreCode: string;
    darkStoreName: string;
    areaName: string;
  };
  stall: {
    id: string;
    code: string;
    name: string;
    address: string;
    status: "active" | "inactive";
    areaName: string;
    darkStoreName: string;
    darkStoreCode: string;
  } | null;
  stalls?: AreaStallStat[];
  stats: {
    total: number;
    appDownloaded: number;
    orderPlaced: number;
    notOrdered: number;
    today: number;
  };
  myStats?: {
    total: number;
    appDownloaded: number;
    orderPlaced: number;
    notOrdered: number;
    today: number;
  };
}

export interface RecordInput {
  customerName: string;
  phone: string;
  locality: string;
  appDownloaded: boolean;
  orderPlaced: boolean;
  notes?: string;
  stallId?: string;
}

export const stallAdminApi = {
  darkStores: () => api.get<DarkStoreOption[]>("/api/v1/admin/container-stalls/dark-stores"),
  stalls: () => api.get<ContainerStallRow[]>("/api/v1/admin/container-stalls"),
  createStall: (body: { name: string; darkStoreId: string; address: string }) =>
    api.post<ContainerStallRow>("/api/v1/admin/container-stalls", body),
  setStallStatus: (stallId: string, status: "active" | "inactive") =>
    api.patch<{ id: string; status: string }>(`/api/v1/admin/container-stalls/${stallId}`, { status }),
  deleteStall: (stallId: string) => api.delete<{ id: string }>(`/api/v1/admin/container-stalls/${stallId}`),
  deleteManager: (managerId: string) =>
    api.delete<{ id: string }>(`/api/v1/admin/container-stalls/managers/${managerId}`),
  managers: () => api.get<StallManagerRow[]>("/api/v1/admin/container-stalls/managers"),
  createManager: (body: { name: string; email: string; password: string; phone: string; stallIds: string[] }) =>
    api.post<{ manager: StallManagerRow; credentials: IssuedCredentials }>("/api/v1/admin/container-stalls/managers", body),
  assignStalls: (managerId: string, body: { stallIds: string[]; note?: string }) =>
    api.put<StallManagerRow>(`/api/v1/admin/container-stalls/managers/${managerId}/stalls`, body),
  updateManager: (managerId: string, body: { status?: "active" | "inactive"; password?: string }) =>
    api.patch<{ manager: StallManagerRow; credentials?: IssuedCredentials }>(
      `/api/v1/admin/container-stalls/managers/${managerId}`,
      body,
    ),
  records: (filter: { darkStoreId?: string; stallId?: string }) =>
    api.get<StallRecordsResponse>("/api/v1/admin/container-stalls/records", {
      darkStoreId: filter.darkStoreId || undefined,
      stallId: filter.stallId || undefined,
    }),
  deleteRecord: (recordId: string) => api.delete<{ id: string }>(`/api/v1/admin/container-stalls/records/${recordId}`),
};

export const stallSelfApi = {
  me: () => api.get<MyStallDashboard>("/api/v1/stall-manager/me"),
  records: () => api.get<StallRecord[]>("/api/v1/stall-manager/records"),
  createRecord: (body: RecordInput) => api.post<StallRecord>("/api/v1/stall-manager/records", body),
  updateRecord: (recordId: string, body: RecordInput) =>
    api.patch<StallRecord>(`/api/v1/stall-manager/records/${recordId}`, body),
  deleteRecord: (recordId: string) => api.delete<{ id: string }>(`/api/v1/stall-manager/records/${recordId}`),
};

export function formatRecordedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
