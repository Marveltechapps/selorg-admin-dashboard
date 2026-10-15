import { api } from "@/lib/apiClient";
import type { Tone } from "@/types/common";

const FLEET = "/api/v1/admin/delivery-fleet";

export const KEY = ["bulk-delivery"] as const;

export const VEHICLE_TYPES = ["E-Auto", "Van", "Car", "Motorbike (Gas)", "Electric Scooter", "Bicycle"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];
export const FUEL_TYPES = ["EV", "Petrol", "Diesel", "Other"] as const;
export type FuelType = (typeof FUEL_TYPES)[number];
export const BULK_TYPES: ReadonlySet<string> = new Set(["E-Auto", "Van", "Car"]);

export const FUEL_FOR_TYPE: Record<VehicleType, readonly FuelType[]> = {
  "E-Auto": ["EV"],
  "Electric Scooter": ["EV"],
  Bicycle: ["Other"],
  Van: ["EV", "Petrol", "Diesel"],
  Car: ["EV", "Petrol", "Diesel"],
  "Motorbike (Gas)": ["Petrol"],
};

export const RETIRE_REASONS = {
  end_of_life: "End of service life",
  accident_writeoff: "Accident write-off",
  sold: "Sold",
  lease_ended: "Lease ended",
  other: "Other",
} as const;
export type RetireReason = keyof typeof RETIRE_REASONS;

export type VehicleTab = "all" | "bulk" | "single" | "service" | "documents" | "retired";

export interface VehicleRow {
  id: string;
  code: string;
  registration: string;
  type: VehicleType;
  fuelType: FuelType;
  mode: "bulk" | "single";
  homeStore: { id: string; code: string; name: string } | null;
  capacityBags: number | null;
  capacityKg: number | null;
  operator: { id: string; name: string } | null;
  status: { key: string; label: string; tone: Tone };
  documents: {
    rcValidTill: string | null;
    insuranceValidTill: string | null;
    pucValidTill: string | null;
    expired: boolean;
    expiringSoon: boolean;
  };
  odometerKm: number;
  nextServiceDue: string | null;
  notes: string;
  retiredAt: string | null;
  retiredReason: string | null;
  tripsToday: number;
  activeBatch: string | null;
  updatedAt: string;
}

export interface VehicleListing {
  rows: VehicleRow[];
  total: number;
  page: number;
  limit: number;
  kpis: { vehicles: number; bulk: number; single: number; inService: number; documentsDue: number; retired: number };
}

export interface VehicleInput {
  registration?: string;
  type: VehicleType;
  fuelType: FuelType;
  homeStoreId: string;
  capacityBags?: number;
  capacityKg?: number;
  rcValidTill?: string;
  insuranceValidTill?: string;
  pucValidTill?: string;
  odometerKm?: number;
  notes?: string;
}

export interface StoreOption {
  id: string;
  code: string;
  name: string;
}

export interface VehicleFilter {
  q?: string;
  tab?: VehicleTab;
  storeId?: string;
  page?: number;
}

function clean<T extends object>(f: T): Record<string, string | number> {
  return Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined && v !== "")) as Record<string, string | number>;
}

export const fleetApi = {
  vehicles: (f: VehicleFilter = {}) => api.get<VehicleListing>(`${FLEET}/vehicles`, clean(f)),
  storeOptions: () => api.get<StoreOption[]>(`${FLEET}/vehicles/store-options`),
  createVehicle: (body: VehicleInput) => api.post<VehicleRow>(`${FLEET}/vehicles`, body),
  updateVehicle: (id: string, body: Partial<VehicleInput> & { updatedAt: string }) => api.patch<VehicleRow>(`${FLEET}/vehicles/${id}`, body),
  retireVehicle: (id: string, body: { reason: RetireReason; note: string }) => api.post<VehicleRow>(`${FLEET}/vehicles/${id}/retire`, body),
};

// ─── Dispatch operations ──────────────────────────────────────────────────────

export interface Listing<Row, K> {
  rows: Row[];
  total: number;
  page: number;
  limit: number;
  kpis: K;
}

export interface PageFilter<T extends string> {
  q?: string;
  tab?: T;
  storeId?: string;
  batchId?: string;
  page?: number;
}

export const HOLD_REASONS = {
  credit_check: "Credit check",
  po_mismatch: "PO mismatch",
  client_request: "Client request",
  address_issue: "Address issue",
  stock_issue: "Stock issue",
  other: "Other",
} as const;
export type HoldReason = keyof typeof HOLD_REASONS;

export interface QueueRow {
  orderNumber: string;
  client: string;
  address: string;
  store: { id: string; code: string; name: string } | null;
  lines: number;
  units: number;
  bags: number;
  value: number;
  deliveryDate: string | null;
  slot: string;
  priority: "High" | "Normal" | "Low";
  stage: number;
  stageLabel: string;
  packed: boolean;
  hold: { reason: HoldReason; label: string; note: string; by: string; at: string } | null;
  updatedAt: string;
}
export type QueueTab = "queued" | "ready" | "held";
export type QueueListing = Listing<QueueRow, { queued: number; ready: number; held: number; batched: number; value: number }>;

export interface BoardRun {
  batchId: string;
  vehicle: string;
  orders: number;
  stops: string;
  driver: string;
  departed: string;
  eta: string;
  status: { key: string; label: string; tone: Tone };
  store: string;
}

export interface BoardOverview {
  asOf: string;
  kpis: {
    activeBatches: number;
    queued: number;
    ready: number;
    held: number;
    batched: number;
    outForDelivery: number;
    vehiclesEnRoute: number;
    exceptions: number;
    completedToday: number;
  };
  active: BoardRun[];
  queue: QueueRow[];
  completed: BoardRun[];
}

export interface TrackingRow {
  id: string;
  vehicle: string;
  vehicleType: string;
  driver: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  nextStop: string;
  lastPing: string;
  fresh: boolean;
  ordersLeft: number | null;
  batchId: string | null;
  status: { key: string; label: string; tone: Tone };
  store: string;
}

export interface TrackingBoard {
  asOf: string;
  kpis: {
    vehicles: number;
    live: number;
    onRoute: number;
    loading: number;
    parked: number;
    inService: number;
    deliveriesRemaining: number;
  };
  rows: TrackingRow[];
}

export interface BatchStopRow {
  stopId: string;
  seq: number;
  orderNumber: string;
  client: string;
  address: string;
  units: number;
  bags: number;
  status: "pending" | "delivered" | "failed";
}
export interface BatchRow {
  batchId: string;
  status: { key: string; label: string; tone: Tone };
  store: { id: string; code: string; name: string };
  vehicle: { id: string; registration: string; class: string };
  operator: { id: string; name: string };
  orders: BatchStopRow[];
  totals: { stops: number; bags: number; units: number; delivered: number; failed: number; pending: number; distanceKm: number | null; estimatedMinutes: number | null };
  route: { routeId: string; version: number; status: "draft" | "published"; publishedVersion: number | null; plannedStartAt: string; plannedStart: string | null } | null;
  load: { confirmedAt: string; confirmedBy: string; bags: number; units: number } | null;
  notes: string;
  assignedAt: string;
  locked: boolean;
  updatedAt: string;
}
export type BatchTab = "planned" | "active" | "completed";
export type BatchListing = Listing<BatchRow, { planned: number; active: number; completedToday: number; ordersOnBatches: number }>;

export interface BatchOptions {
  store: { id: string; code: string; name: string };
  orders: QueueRow[];
  vehicles: { id: string; registration: string; type: string; capacityBags: number | null; busy: string | null }[];
  operators: { id: string; name: string; code: string; shift: string; unavailable: string | null }[];
}
export interface BatchInput {
  storeId: string;
  vehicleId: string;
  operatorId: string;
  orderNumbers: string[];
  notes?: string;
}

export interface LoadRow extends BatchRow {
  capacityBags: number | null;
  vehicleAvailable: boolean;
  notReady: { orderNumber: string; reason: string }[];
  canConfirm: boolean;
}
export type LoadTab = "to_load" | "loaded" | "dispatched";
export type LoadListing = Listing<LoadRow, { toLoad: number; loaded: number; loadedToday: number }>;

export interface RouteRow {
  routeId: string;
  batchId: string;
  version: number;
  publishedVersion: number | null;
  status: "draft" | "published";
  statusLabel: string;
  optimised: boolean;
  plannedStartAt: string;
  plannedStart: string | null;
  publishedAt: string | null;
  publishedBy: string | null;
  batchStatus: string;
  store: { id: string; code: string; name: string };
  vehicle: string;
  operator: string;
  stops: { seq: number; stopId: string; orderNumber: string; client: string; address: string; bags: number; legKm: number; distanceKm: number; etaMinutes: number; eta: string | null; status: string }[];
  totals: { stops: number; distanceKm: number; minutes: number; finish: string | null };
  locked: boolean;
  updatedAt: string;
}
export type RouteTab = "draft" | "published" | "completed";
export interface RouteListing extends Listing<RouteRow, { draft: number; published: number; unrouted: number }> {
  unrouted: { batchId: string; operator: string; vehicle: string; storeCode: string; orders: { orderNumber: string; client: string }[] }[];
}

export const FAILURE_REASONS = {
  unreachable: "Customer not reachable",
  refused: "Refused delivery",
  address: "Wrong or incomplete address",
  other: "Other",
} as const;
export type FailureReason = keyof typeof FAILURE_REASONS;

export interface StopRow {
  batchId: string;
  batchStatus: string;
  stopId: string;
  seq: number;
  orderNumber: string;
  client: string;
  address: string;
  phone: string;
  operator: string;
  vehicle: string;
  storeCode: string;
  bags: number;
  units: number;
  eta: number | null;
  status: "pending" | "delivered" | "failed";
  paymentMode: "cod" | "prepaid";
  codAmount: number | null;
  codCollected: number | null;
  deliveredAt: string | null;
  deliveredTime: string | null;
  failedAt: string | null;
  failedTime: string | null;
  failureReason: FailureReason | null;
  failureLabel: string | null;
  failureNote: string;
  deliveryNote: string;
  canAct: boolean;
}
export type StopTab = "pending" | "delivered" | "failed";
export interface StopListing extends Listing<StopRow, { pending: number; deliveredToday: number; failedToday: number }> {
  runs: { batchId: string; status: string; operator: string; vehicle: string }[];
}

export const RESOLUTIONS = {
  resolved_with_customer: "Resolved with customer",
  redelivered: "Redelivered",
  returned_to_store: "Returned to store",
  written_off: "Written off",
  other: "Other",
} as const;
export type Resolution = keyof typeof RESOLUTIONS;

export interface ExceptionRow {
  exceptionId: string;
  batchId: string;
  stopId: string;
  orderNumber: string;
  client: string;
  driver: string;
  storeCode: string;
  type: FailureReason;
  typeLabel: string;
  note: string;
  status: "open" | "resolved" | "rescheduled";
  reportedAt: string;
  reportedBy: string;
  ageMinutes: number | null;
  resolution: { code: Resolution; label: string; note: string; at: string; by: string } | null;
  reschedule: { deliveryDate: string; slot: string; note: string; at: string; by: string } | null;
  updatedAt: string;
}
export type ExceptionTab = "open" | "closed";
export type ExceptionListing = Listing<ExceptionRow, { open: number; resolvedToday: number; rescheduledToday: number; oldestOpenMinutes: number | null }>;

export const OPERATOR_VEHICLE_TYPES = { auto: "Auto", ev_auto: "E-Auto", van: "Van" } as const;
export type OperatorVehicleType = keyof typeof OPERATOR_VEHICLE_TYPES;

export interface OperatorRow {
  id: string;
  code: string;
  name: string;
  phone: string;
  status: string;
  availability: string;
  store: { id: string; code: string; name: string } | null;
  vehicleType: OperatorVehicleType | "";
  vehicleTypeLabel: string;
  licence: { number: string; validTill: string | null; status: "valid" | "due" | "expired" | "missing"; label: string };
  shift: { start: string; end: string };
  activeBatchId: string | null;
  defaultVehicle: { id: string; registration: string } | null;
  updatedAt: string;
}
export type OperatorTab = "all" | "on_batch" | "available" | "licence_due" | "inactive";
export type OperatorListing = Listing<OperatorRow, { active: number; onBatch: number; available: number; licenceDue: number }>;
export interface OperatorInput {
  name: string;
  storeId: string;
  vehicleType: OperatorVehicleType;
  licenceNumber: string;
  licenceValidTill: string;
  shiftStart: string;
  shiftEnd: string;
  vehicleId?: string;
  phone?: string;
}

export const opsApi = {
  overview: () => api.get<BoardOverview>(`${FLEET}/overview`),
  tracking: () => api.get<TrackingBoard>(`${FLEET}/tracking`),
  queue: (f: PageFilter<QueueTab> = {}) => api.get<QueueListing>(`${FLEET}/queue`, clean(f)),
  hold: (orderNumber: string, body: { reason: HoldReason; note: string }) => api.post<QueueRow>(`${FLEET}/queue/${orderNumber}/hold`, body),
  release: (orderNumber: string, note?: string) => api.post<QueueRow>(`${FLEET}/queue/${orderNumber}/release`, note ? { note } : {}),

  batches: (f: PageFilter<BatchTab> = {}) => api.get<BatchListing>(`${FLEET}/batches`, clean(f)),
  batchOptions: (storeId: string, batchId?: string) => api.get<BatchOptions>(`${FLEET}/batches/options`, clean({ storeId, batchId })),
  createBatch: (body: BatchInput) => api.post<BatchRow>(`${FLEET}/batches`, body),
  updateBatch: (batchId: string, body: Partial<Omit<BatchInput, "storeId">> & { updatedAt: string }) => api.patch<BatchRow>(`${FLEET}/batches/${batchId}`, body),
  deleteBatch: (batchId: string) => api.delete<{ batchId: string; releasedOrders: number }>(`${FLEET}/batches/${batchId}`),

  loadPlans: (f: PageFilter<LoadTab> = {}) => api.get<LoadListing>(`${FLEET}/load-plans`, clean(f)),
  confirmLoad: (batchId: string) => api.post<BatchRow>(`${FLEET}/load-plans/${batchId}/confirm`, {}),
  dispatchLoad: (batchId: string) => api.post<BatchRow>(`${FLEET}/load-plans/${batchId}/dispatch`, {}),

  routes: (f: PageFilter<RouteTab> = {}) => api.get<RouteListing>(`${FLEET}/routes`, clean(f)),
  createRoute: (body: { batchId: string; plannedStart: string; sequence?: string[] }) => api.post<RouteRow>(`${FLEET}/routes`, body),
  updateRoute: (routeId: string, body: { plannedStart?: string; sequence?: string[]; updatedAt: string }) => api.patch<RouteRow>(`${FLEET}/routes/${routeId}`, body),
  publishRoute: (routeId: string) => api.post<RouteRow>(`${FLEET}/routes/${routeId}/publish`, {}),

  stops: (f: PageFilter<StopTab> = {}) => api.get<StopListing>(`${FLEET}/stops`, clean(f)),
  deliver: (batchId: string, stopId: string, body: { codCollected?: number; note?: string }) =>
    api.post<{ orderNumber: string }>(`${FLEET}/stops/${batchId}/${stopId}/deliver`, body),
  fail: (batchId: string, stopId: string, body: { reason: FailureReason; note: string }) =>
    api.post<{ orderNumber: string; exceptionId: string | null }>(`${FLEET}/stops/${batchId}/${stopId}/fail`, body),

  exceptions: (f: PageFilter<ExceptionTab> = {}) => api.get<ExceptionListing>(`${FLEET}/exceptions`, clean(f)),
  resolve: (id: string, body: { resolution: Resolution; note: string }) => api.post<ExceptionRow>(`${FLEET}/exceptions/${id}/resolve`, body),
  reschedule: (id: string, body: { deliveryDate: string; slot: string; note?: string }) =>
    api.post<ExceptionRow & { customerNotified: boolean }>(`${FLEET}/exceptions/${id}/reschedule`, body),

  operators: (f: PageFilter<OperatorTab> = {}) => api.get<OperatorListing>(`${FLEET}/operators`, clean(f)),
  createOperator: (body: OperatorInput) => api.post<OperatorRow>(`${FLEET}/operators`, body),
  updateOperator: (id: string, body: Partial<OperatorInput> & { updatedAt: string }) => api.patch<OperatorRow>(`${FLEET}/operators/${id}`, body),
};

export const BULK_SLOTS = ["06:00 – 08:00", "08:00 – 10:00", "10:00 – 12:00", "14:00 – 16:00", "16:00 – 18:00"] as const;

export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const addDaysIst = (n: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(Date.now() + n * 86_400_000));
/** `YYYY-MM-DDTHH:mm` in IST, for datetime-local inputs. */
export const istLocalInput = (d: Date) => new Date(d.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 16);

/** TN09AB1234 or Bharat series 22BH1234AA, spaces and hyphens ignored. */
export const REGISTRATION_RE = /^([A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}|\d{2}BH\d{4}[A-Z]{1,2})$/;
export const normaliseRegistration = (v: string) => v.replace(/[\s-]+/g, "").toUpperCase();

export const errorText = (err: unknown, fallback = "Something went wrong") => (err instanceof Error && err.message ? err.message : fallback);
export const todayIst = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
