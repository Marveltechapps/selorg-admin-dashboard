import { brand } from "@/brands";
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
export interface ConversionStall {
  id: string;
  code: string;
  name: string;
  status: StallStatus;
  areaName: string;
  employeeName: string;
  customers: number;
  today: number;
  downloads: number;
  firstOrders: number;
  createdAt: string;
}
export interface ConversionListing {
  rows: ConversionRow[];
  stalls: ConversionStall[];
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
  coveredStallIds: string[];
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
export interface AdStall {
  id: string;
  code: string;
  name: string;
  status: StallStatus;
  areaName: string;
  employeeName: string;
  ads: number;
  running: number;
  scheduled: number;
  drafts: number;
}
export interface AdListing {
  rows: AdRow[];
  stalls: AdStall[];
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

export type SampleSource = "marketing_stock" | "warehouse_marketing" | "vendor_supply";
export type SampleStatus = "active" | "exhausted" | "reconciled";
export interface ProductOption {
  id: string;
  name: string;
  sku: string;
}
export interface SampleRow {
  id: string;
  code: string;
  product: ProductOption;
  stall: Ref;
  areaName: string;
  employeeName: string;
  source: SampleSource;
  allocated: number;
  distributed: number;
  returned: number;
  wastage: number;
  remaining: number;
  reached: number;
  lastDistribution: { qty: number; date: string; by: string } | null;
  distributions: { qty: number; date: string; interactions: number; note: string; by: string }[];
  status: SampleStatus;
  issuedOn: string;
  issuedBy: string;
  updatedAt: string;
}
export interface SampleStall {
  id: string;
  code: string;
  name: string;
  status: StallStatus;
  areaName: string;
  employeeName: string;
  allocations: number;
  active: number;
  remaining: number;
  distributed: number;
}
export interface SampleListing {
  rows: SampleRow[];
  stalls: SampleStall[];
  tabCounts: Record<"all" | SampleStatus, number>;
  kpis: { activeAllocations: number; unitsAtStalls: number; distributedToday: number; distributedTotal: number; customersReached: number; exhausted: number };
}

export type RuleMetric = "first_orders" | "registrations" | "app_downloads" | "interactions";
export type RuleType = "per_unit" | "threshold";
export type RulePeriod = "daily" | "monthly";
export type RuleStatus = "draft" | "active" | "expired";
export interface RuleInput {
  name: string;
  metric: RuleMetric;
  type: RuleType;
  threshold: number;
  amount: number;
  period: RulePeriod;
  areaId: string | null;
  stallId: string | null;
  effectiveFrom: string;
  effectiveTo: string | null;
}
export interface RuleRow extends RuleInput {
  id: string;
  code: string;
  areaName: string;
  stallName: string;
  status: RuleStatus;
  version: number;
  history: { version: number; changedBy: string; changedAt: string; note: string; snapshot: Partial<RuleInput> }[];
  monthToDate: { employees: number; payout: number; units: number };
  activatedBy: string;
  createdBy: string;
  updatedAt: string;
}
export interface RuleListing {
  rows: RuleRow[];
  tabCounts: Record<"all" | RuleStatus, number>;
  kpis: { active: number; drafts: number; expired: number; areaSpecific: number; monthToDatePayout: number; employeesEarning: number };
}

export type EarningStatus = "pending" | "approved" | "on_hold" | "paid";
export type EarningTab = "all" | EarningStatus;
export type EarningSort = "code" | "employeeName" | "fixedSalary" | "incentiveTotal" | "total" | "status";
export type PaymentMethod = "bank_transfer" | "upi" | "cash";
export interface EarningRow {
  id: string;
  code: string;
  period: string;
  employee: { id: string; code: string; name: string };
  areaName: string;
  stallCode: string;
  workedDays: number;
  periodDays: number;
  monthlySalary: number;
  fixedSalary: number;
  incentives: { ruleId: string; ruleCode: string; ruleName: string; metric: string; units: number; amount: number }[];
  incentiveTotal: number;
  deduction: number;
  deductionNote: string;
  total: number;
  status: EarningStatus;
  calculatedAt: string;
  calculatedBy: string;
  approvedAt: string | null;
  approvedBy: string;
  holdReason: string;
  paidOn: string | null;
  paymentMethod: PaymentMethod | "";
  paymentRef: string;
  paidBy: string;
  updatedAt: string;
}
export interface EarningFilter {
  period?: string;
  tab: EarningTab;
  q?: string;
  areaId?: string;
  sort: EarningSort;
  dir: "asc" | "desc";
  page: number;
  limit: number;
}
export interface EarningListing {
  period: string;
  periods: string[];
  periodOpen: boolean;
  rows: EarningRow[];
  total: number;
  page: number;
  limit: number;
  tabCounts: Record<EarningTab, number>;
  kpis: { payable: number; fixedSalary: number; incentives: number; employees: number; onHold: number; avgIncentive: number; pendingPayout: number; paidOut: number };
}
const earningParams = (f: Partial<EarningFilter>) => ({
  period: f.period || undefined,
  tab: f.tab,
  q: f.q?.trim() || undefined,
  areaId: f.areaId || undefined,
  sort: f.sort,
  dir: f.dir,
  page: f.page,
  limit: f.limit,
});

export const stallNetworkApi = {
  earnings: (f: EarningFilter) => api.get<EarningListing>(`${BASE}/earnings`, earningParams(f)),
  exportEarnings: (f: Omit<EarningFilter, "page" | "limit">) => api.get<{ period: string; rows: EarningRow[] }>(`${BASE}/earnings/export`, earningParams(f)),
  calculateEarnings: (period: string) => api.post<{ period: string; created: number; recalculated: number; locked: number }>(`${BASE}/earnings/calculate`, { period }),
  adjustEarning: (id: string, body: { deduction: number; note: string; updatedAt?: string }) => api.patch<EarningRow>(`${BASE}/earnings/${id}`, body),
  approveEarning: (id: string, updatedAt?: string) => api.post<EarningRow>(`${BASE}/earnings/${id}/approve`, { updatedAt }),
  holdEarning: (id: string, body: { reason: string; updatedAt?: string }) => api.post<EarningRow>(`${BASE}/earnings/${id}/hold`, body),
  releaseEarning: (id: string, updatedAt?: string) => api.post<EarningRow>(`${BASE}/earnings/${id}/release`, { updatedAt }),
  payEarning: (id: string, body: { paidOn: string; method: PaymentMethod; reference: string; updatedAt?: string }) =>
    api.post<EarningRow>(`${BASE}/earnings/${id}/pay`, body),

  productOptions: (q?: string) => api.get<ProductOption[]>(`${BASE}/samples/product-options`, { q: q?.trim() || undefined }),
  samples: (f: { tab: "all" | SampleStatus; q?: string; areaId?: string }) =>
    api.get<SampleListing>(`${BASE}/samples`, { tab: f.tab, q: f.q?.trim() || undefined, areaId: f.areaId || undefined }),
  issueSamples: (body: { productId: string; stallId: string; qty: number; source: SampleSource; note?: string }) => api.post<SampleRow>(`${BASE}/samples`, body),
  recordDistribution: (id: string, body: { qty: number; date: string; interactions: number; note?: string }) =>
    api.post<unknown>(`${BASE}/samples/${id}/distributions`, body),
  reconcileSamples: (id: string, body: { returned: number; wastage: number; note: string }) => api.post<unknown>(`${BASE}/samples/${id}/reconcile`, body),

  rules: (f: { tab: "all" | RuleStatus; q?: string }) => api.get<RuleListing>(`${BASE}/incentive-rules`, { tab: f.tab, q: f.q?.trim() || undefined }),
  createRule: (body: RuleInput) => api.post<RuleRow>(`${BASE}/incentive-rules`, body),
  updateRule: (id: string, body: Partial<RuleInput> & { changeNote?: string; updatedAt?: string }) => api.patch<RuleRow>(`${BASE}/incentive-rules/${id}`, body),
  activateRule: (id: string) => api.post<RuleRow>(`${BASE}/incentive-rules/${id}/activate`, {}),
  expireRule: (id: string, body: { note: string }) => api.post<RuleRow>(`${BASE}/incentive-rules/${id}/expire`, body),
  deleteRule: (id: string) => api.delete<{ id: string }>(`${BASE}/incentive-rules/${id}`),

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

export const SAMPLE_STATUS: Record<SampleStatus, { label: string; tone: Tone }> = {
  active: { label: "Distributing", tone: "green" },
  exhausted: { label: "Exhausted", tone: "amber" },
  reconciled: { label: "Reconciled", tone: "grey" },
};
export const SAMPLE_SOURCES: Record<SampleSource, string> = {
  marketing_stock: "Marketing stock",
  warehouse_marketing: "Warehouse — marketing account",
  vendor_supply: "Vendor sample supply",
};
export const RULE_STATUS: Record<RuleStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "grey" },
  active: { label: "Active", tone: "green" },
  expired: { label: "Expired", tone: "amber" },
};
export const RULE_METRICS: Record<RuleMetric, { label: string; unit: string }> = {
  first_orders: { label: "First orders", unit: "first order" },
  registrations: { label: "Registrations", unit: "registration" },
  app_downloads: { label: "App downloads", unit: "download" },
  interactions: { label: "Customer interactions", unit: "customer" },
};
export function ruleCondition(r: Pick<RuleInput, "metric" | "type" | "threshold" | "amount" | "period">): string {
  const m = RULE_METRICS[r.metric];
  if (r.type === "per_unit") return `${inr(r.amount)} per ${m.unit}`;
  return `${inr(r.amount)} when ≥ ${r.threshold} ${m.label.toLowerCase()} in a ${r.period === "daily" ? "day" : "month"}`;
}

export const EARNING_STATUS: Record<EarningStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending approval", tone: "blue" },
  approved: { label: "Approved", tone: "green" },
  on_hold: { label: "On hold", tone: "amber" },
  paid: { label: "Paid", tone: "grey" },
};
export const PAYMENT_METHODS: Record<PaymentMethod, string> = { bank_transfer: "Bank transfer (NEFT/IMPS)", upi: "UPI", cash: "Cash" };

export const monthLabel = (period: string) =>
  new Date(`${period}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

/** Spreadsheet apps execute cells starting with = + - @ as formulas. */
const csvCell = (v: string | number) => {
  const s = String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};
export function earningsCsv(rows: EarningRow[]): string {
  const head = ["Earning", "Month", "Employee code", "Employee", "Area", "Stall", "Days worked", "Fixed salary", "Incentive", "Deduction", "Total payable", "Status", "Paid on", "Payment ref"];
  const body = rows.map((r) => [
    r.code,
    r.period,
    r.employee.code,
    r.employee.name,
    r.areaName,
    r.stallCode,
    `${r.workedDays}/${r.periodDays}`,
    r.fixedSalary,
    r.incentiveTotal,
    r.deduction,
    r.total,
    EARNING_STATUS[r.status].label,
    r.paidOn ?? "",
    r.paymentRef,
  ]);
  return [head, ...body].map((line) => line.map(csvCell).join(",")).join("\n");
}

const html = (s: string | number) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export function payslipHtml(r: EarningRow): string {
  const lines: [string, string][] = [
    [`Fixed salary (${r.workedDays}/${r.periodDays} days of ${inr(r.monthlySalary)})`, inr(r.fixedSalary)],
    ...r.incentives.map((l): [string, string] => [`${l.ruleName} (${l.ruleCode}) — ${l.units} counted`, inr(l.amount)]),
    ...(r.deduction ? [[`Deduction${r.deductionNote ? ` — ${r.deductionNote}` : ""}`, `− ${inr(r.deduction)}`] as [string, string]] : []),
  ];
  return `<!doctype html><html><head><meta charset="utf-8"><title>Payslip ${html(r.code)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:640px;margin:32px auto;color:#111}table{width:100%;border-collapse:collapse}td{padding:8px;border-bottom:1px solid #ddd}td:last-child{text-align:right}.total td{font-weight:700;border-top:2px solid #111}.muted{color:#666;font-size:13px}</style></head>
<body><h2>${html(brand.name)} — Payslip</h2>
<p><b>${html(r.employee.name)}</b> (${html(r.employee.code)})<br><span class="muted">${html(r.areaName)}${r.stallCode ? ` · ${html(r.stallCode)}` : ""} · ${html(monthLabel(r.period))} · ${html(r.code)}</span></p>
<table>${lines.map(([k, v]) => `<tr><td>${html(k)}</td><td>${html(v)}</td></tr>`).join("")}
<tr class="total"><td>Net pay</td><td>${html(inr(r.total))}</td></tr></table>
<p class="muted">${r.status === "paid" ? `Paid on ${html(r.paidOn ?? "")} via ${html(PAYMENT_METHODS[r.paymentMethod as PaymentMethod] ?? r.paymentMethod)}${r.paymentRef ? ` (ref ${html(r.paymentRef)})` : ""}` : `Status: ${html(EARNING_STATUS[r.status].label)}`}${r.approvedBy ? ` · Approved by ${html(r.approvedBy)}` : ""}</p>
</body></html>`;
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const errorText = (err: unknown, fallback = "Something went wrong") => (err instanceof Error && err.message ? err.message : fallback);
export const PHONE_RE = /^[6-9]\d{9}$/;
export const todayIst = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
