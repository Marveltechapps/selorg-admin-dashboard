import { api } from "@/lib/apiClient";
import type { Tone } from "@/types/common";

const BASE = "/api/v1/admin/stall-network";

export type AreaStatus = "active" | "under_review" | "inactive";
export type StallStatus = "planned" | "setup_pending" | "active" | "temporarily_closed" | "maintenance" | "inactive";
export type StallDays = "all_days" | "mon_sat" | "weekends";
export type EmployeeStatus = "unassigned" | "active" | "on_leave" | "suspended" | "exited";
export type DeactivationReason = "site_lost" | "low_conversion" | "area_restructure" | "permit_revoked" | "replaced";
export type StaffAction = "unassign" | "reassign" | "exit";

interface Ref {
  id: string;
  code: string;
  name: string;
}

export interface DarkStoreOption {
  id: string;
  code: string;
  name: string;
  city: string;
  areaId: string | null;
  areaName: string | null;
}

export interface AreaRow {
  id: string;
  code: string;
  name: string;
  darkStoreId: string;
  darkStore: string;
  city: string;
  targetStalls: number;
  stalls: { total: number; open: number; active: number };
  employees: number;
  interactionsToday: number;
  ordersToday: number;
  conversionRate: number;
  complete: boolean;
  status: AreaStatus;
  notes: string;
  updatedAt: string;
}

export interface StallRow {
  id: string;
  code: string;
  name: string;
  area: Ref | null;
  darkStore: string;
  address: string;
  openTime: string;
  closeTime: string;
  hours: string;
  days: StallDays;
  employee: Ref | null;
  visitorsToday: number;
  downloads: number;
  firstOrders: number;
  status: StallStatus;
  statusLabel: string;
  statusReason: string;
  closedUntil: string | null;
  updatedAt: string;
}

export interface StallOption {
  id: string;
  code: string;
  name: string;
  status: StallStatus;
  areaId: string | null;
  areaName: string | null;
  employeeName: string | null;
  available: boolean;
}

export interface EmployeeRow {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  area: Ref | null;
  stall: Ref | null;
  stallCustomers: number;
  stallOrders: number;
  fixedSalary: number;
  joinedOn: string;
  status: EmployeeStatus;
  assignedAt: string | null;
  updatedAt: string;
}

interface Listing<R, K> {
  rows: R[];
  kpis: K;
}
export type AreaListing = Listing<AreaRow, { areas: number; underReview: number; stalls: number; activeStalls: number; employees: number; complete: number }>;
export type StallListing = Listing<StallRow, { stalls: number; active: number; settingUp: number; closed: number; unstaffed: number; inactive: number }>;
export type EmployeeListing = Listing<
  EmployeeRow,
  { employees: number; active: number; unassigned: number; onLeave: number; suspended: number; monthlyPayroll: number }
>;

export interface ListFilter {
  q?: string;
  status?: string;
  areaId?: string;
}
const clean = (f: ListFilter) => ({ q: f.q?.trim() || undefined, status: f.status || undefined, areaId: f.areaId || undefined });

export interface AreaInput {
  name: string;
  darkStoreId: string;
  targetStalls: number;
  notes?: string;
}
export interface StallInput {
  areaId: string;
  name: string;
  address: string;
  openTime: string;
  closeTime: string;
  days: StallDays;
  status?: "planned" | "setup_pending" | "active";
}
export interface EmployeeInput {
  name: string;
  phone: string;
  email?: string;
  areaId: string;
  fixedSalary: number;
  joinedOn: string;
  stallId?: string;
}

export type ConversionTab = "all" | "today" | "completed" | "dropped" | "registered_no_order";
export interface ConversionRow {
  id: string;
  code: string;
  stall: Ref;
  areaName: string;
  employeeName: string;
  customerName: string;
  phone: string;
  locality: string;
  appDownloaded: boolean;
  registered: boolean;
  orderPlaced: boolean;
  status: { key: string; label: string };
  source: "admin" | "stall_manager";
  recordedBy: string;
  recordedAt: string;
}
export interface ConversionListing {
  rows: ConversionRow[];
  page: number;
  limit: number;
  total: number;
  tabCounts: Record<ConversionTab, number>;
  kpis: {
    interactionsToday: number;
    downloadsToday: number;
    registeredToday: number;
    firstOrdersToday: number;
    conversionRateToday: number;
    lifetimeConversions: number;
  };
}
export interface ConversionInput {
  stallId: string;
  customerName: string;
  phone: string;
  locality: string;
  appDownloaded: boolean;
  registered: boolean;
  orderPlaced: boolean;
  notes?: string;
}

export type AdType = "poster" | "standee" | "banner" | "digital";
export type AdScope = "all" | "areas" | "stalls";
export type AdStatus = "draft" | "scheduled" | "running" | "ended";
export type AdEndReason = "budget_met" | "target_achieved" | "low_roi" | "replaced";
export interface AdRow {
  id: string;
  code: string;
  title: string;
  type: AdType;
  campaign: string;
  creative: string;
  scope: AdScope;
  areaIds: string[];
  stallIds: string[];
  areas: string;
  stallCount: number;
  stallCodes: string[];
  startDate: string;
  endDate: string;
  budget: number;
  interactions: number;
  status: AdStatus;
  endReason: string;
  createdBy: string;
  updatedAt: string;
}
export interface AdListing {
  rows: AdRow[];
  tabCounts: Record<"all" | AdStatus, number>;
  kpis: { running: number; scheduled: number; drafts: number; stallsCovered: number; liveInteractions: number; liveBudget: number };
}
export interface AdInput {
  title: string;
  type: AdType;
  campaign: string;
  creative?: string;
  scope: AdScope;
  areaIds: string[];
  stallIds: string[];
  startDate: string;
  endDate: string;
  budget: number;
}

export const stallNetworkApi = {
  conversions: (f: { tab: ConversionTab; q?: string; areaId?: string; stallId?: string; page: number; limit?: number }) =>
    api.get<ConversionListing>(`${BASE}/conversions`, {
      tab: f.tab,
      q: f.q?.trim() || undefined,
      areaId: f.areaId || undefined,
      stallId: f.stallId || undefined,
      page: f.page,
      limit: f.limit ?? 25,
    }),
  createConversion: (body: ConversionInput) => api.post<ConversionRow>(`${BASE}/conversions`, body),

  ads: (f: { tab: "all" | AdStatus; q?: string }) => api.get<AdListing>(`${BASE}/ads`, { tab: f.tab, q: f.q?.trim() || undefined }),
  createAd: (body: AdInput) => api.post<AdRow>(`${BASE}/ads`, body),
  updateAd: (id: string, body: Partial<AdInput> & { updatedAt?: string }) => api.patch<AdRow>(`${BASE}/ads/${id}`, body),
  publishAd: (id: string) => api.post<{ stalls: number; notified: number }>(`${BASE}/ads/${id}/publish`, {}),
  endAd: (id: string, body: { reason: AdEndReason; note: string }) => api.post<AdRow>(`${BASE}/ads/${id}/end`, body),
  deleteAd: (id: string) => api.delete<{ id: string }>(`${BASE}/ads/${id}`),

  darkStoreOptions: () => api.get<DarkStoreOption[]>(`${BASE}/areas/dark-store-options`),
  areas: (f: ListFilter = {}) => api.get<AreaListing>(`${BASE}/areas`, clean(f)),
  createArea: (body: AreaInput) => api.post<AreaRow>(`${BASE}/areas`, body),
  updateArea: (id: string, body: Partial<AreaInput> & { status?: AreaStatus; updatedAt?: string }) => api.patch<AreaRow>(`${BASE}/areas/${id}`, body),
  deleteArea: (id: string) => api.delete<void>(`${BASE}/areas/${id}`),

  stalls: (f: ListFilter = {}) => api.get<StallListing>(`${BASE}/stalls`, clean(f)),
  stallOptions: (employeeId?: string) => api.get<StallOption[]>(`${BASE}/stalls/options`, { employeeId }),
  createStall: (body: StallInput) => api.post<StallRow>(`${BASE}/stalls`, body),
  updateStall: (id: string, body: Partial<Omit<StallInput, "areaId" | "status">> & { updatedAt?: string }) => api.patch<StallRow>(`${BASE}/stalls/${id}`, body),
  setStallStatus: (id: string, body: { status: Exclude<StallStatus, "inactive">; reason: string; until?: string }) =>
    api.post<StallRow>(`${BASE}/stalls/${id}/status`, body),
  deactivateStall: (id: string, body: { reason: DeactivationReason; staffAction: StaffAction; targetStallId?: string; note: string }) =>
    api.post<{ employeeOutcome: string | null }>(`${BASE}/stalls/${id}/deactivate`, body),

  employees: (f: ListFilter = {}) => api.get<EmployeeListing>(`${BASE}/employees`, clean(f)),
  createEmployee: (body: EmployeeInput) => api.post<EmployeeRow>(`${BASE}/employees`, body),
  updateEmployee: (id: string, body: Partial<Omit<EmployeeInput, "stallId">> & { status?: EmployeeStatus; updatedAt?: string }) =>
    api.patch<EmployeeRow>(`${BASE}/employees/${id}`, body),
  assignEmployee: (id: string, body: { stallId: string; note?: string }) => api.post<unknown>(`${BASE}/employees/${id}/assign`, body),
  unassignEmployee: (id: string) => api.post<unknown>(`${BASE}/employees/${id}/unassign`, {}),
};

export const AREA_STATUS: Record<AreaStatus, { label: string; tone: Tone }> = {
  active: { label: "Active", tone: "green" },
  under_review: { label: "Under review", tone: "amber" },
  inactive: { label: "Inactive", tone: "grey" },
};

export const STALL_STATUS: Record<StallStatus, { label: string; tone: Tone }> = {
  planned: { label: "Planned", tone: "blue" },
  setup_pending: { label: "Setup pending", tone: "amber" },
  active: { label: "Active", tone: "green" },
  temporarily_closed: { label: "Temporarily closed", tone: "amber" },
  maintenance: { label: "Maintenance", tone: "amber" },
  inactive: { label: "Inactive", tone: "grey" },
};

export const EMPLOYEE_STATUS: Record<EmployeeStatus, { label: string; tone: Tone }> = {
  unassigned: { label: "Unassigned", tone: "blue" },
  active: { label: "Active", tone: "green" },
  on_leave: { label: "On leave", tone: "amber" },
  suspended: { label: "Suspended", tone: "red" },
  exited: { label: "Exited", tone: "grey" },
};

export const STALL_DAYS: Record<StallDays, string> = {
  all_days: "All days",
  mon_sat: "Mon – Sat",
  weekends: "Weekends",
};

export const DEACTIVATION_REASONS: Record<DeactivationReason, string> = {
  site_lost: "Site / lease lost",
  low_conversion: "Low conversion",
  area_restructure: "Area restructure",
  permit_revoked: "Permit revoked",
  replaced: "Replaced by a new stall",
};

export const AD_STATUS: Record<AdStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "grey" },
  scheduled: { label: "Scheduled", tone: "blue" },
  running: { label: "Running", tone: "green" },
  ended: { label: "Ended", tone: "amber" },
};
export const AD_TYPES: Record<AdType, string> = { poster: "Poster", standee: "Standee", banner: "Banner", digital: "Digital creative" };
export const AD_END_REASONS: Record<AdEndReason, string> = {
  budget_met: "Budget met",
  target_achieved: "Target achieved",
  low_roi: "Low ROI",
  replaced: "Replaced by a new campaign",
};

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const errorText = (err: unknown, fallback = "Something went wrong") => (err instanceof Error && err.message ? err.message : fallback);
export const PHONE_RE = /^[6-9]\d{9}$/;
export const todayIst = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
