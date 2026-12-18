import type { Badge } from "@/types/common";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { DocItem } from "@/types/approval";

export interface RiderTrackPoint {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  speed?: number | null;
  recordedAt?: string | null;
  orderId?: string | null;
}

export interface RiderOrderRecord {
  id: string;
  orderNumber: string;
  status: string;
  riderStage: string;
  customerName: string;
  address: string;
  total: string;
  distanceKm?: number | null;
  createdAt?: string | null;
  acceptedAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
}

export interface RiderSessionRecord {
  id: string;
  punchIn?: string | null;
  punchOut?: string | null;
  status: string;
  minutes: number;
  ordersCompleted: number;
}

export interface HhdOperatorOption {
  id: string;
  name: string;
  mobile: string;
  role: string;
  deviceId?: string | null;
  lastLogin?: string | null;
}

export interface PickerDetail extends WorkforcePerson {
  faceImageUrl: string | null;
  faceVerificationStatus: string;
  documents: DocItem[];
  tracking?: RiderTrackPoint[];
  orders?: RiderOrderRecord[];
  sessions?: RiderSessionRecord[];
  /** Linked HSD operator id when set. */
  hhdUserId?: string | null;
  hhdLink?: { id: string; name: string; mobile: string } | null;
}

export interface PickerBreakStatus {
  onBreak: boolean;
  allowanceSeconds: number;
  /** All break time, including overrun. */
  totalSeconds: number;
  /** Break time within the allowance; counts as shift time. */
  usedSeconds: number;
  remainingSeconds: number;
  /** Break time past the allowance; excluded from worked hours. */
  overrunSeconds: number;
  currentBreakStartedAt: string | null;
  breaksTaken: number;
}

export type PickerCalendarStatus = "present" | "present_ot" | "half" | "absent" | "off" | "on_duty" | "upcoming";

export interface PickerCalendarDay {
  /** Hub-local `YYYY-MM-DD`. */
  date: string;
  status: PickerCalendarStatus;
  workedMinutes: number;
  overtimeMinutes: number;
  breakMinutes: number;
  breakOverrunMinutes: number;
  lateByMinutes: number;
  firstIn: string | null;
  lastOut: string | null;
  orders: number;
}

export interface PickerSessionBreak {
  startTime: string;
  endTime: string | null;
  minutes: number;
  /** Part of this break past the session allowance. */
  overrunMinutes: number;
}

export interface PickerSession {
  id: string;
  date: string;
  shiftWindow: string | null;
  punchIn: string;
  punchOut: string | null;
  workedMinutes: number;
  breakMinutes: number;
  breakAllowanceMinutes: number;
  breakOverrunMinutes: number;
  overtimeMinutes: number;
  lateByMinutes: number;
  ordersCompleted: number;
  checkoutType: "manual" | "auto_shift_end" | null;
  locationReviewStatus?: "clear" | "pending_review" | null;
  locationSource?: string | null;
  status: string;
  breaks: PickerSessionBreak[];
}

export interface PickerPickOrder {
  id: string;
  orderId: string;
  zone: string | null;
  status: string;
  items: number;
  units: number;
  pickSeconds: number | null;
  targetSeconds: number | null;
  onTime: boolean | null;
  bagId: string | null;
  riderName: string | null;
  startedAt: string | null;
  completedAt: string | null;
}

export interface PickerActivity {
  month: string;
  /** `YYYY-MM`. */
  monthKey: string;
  serverNow: string;
  hhdLinked: boolean;
  /** Live operational state from the backend (presence, HSD device, today's shift, orders). */
  operational?: {
    online: boolean;
    onlineSince: string | null;
    onBreak: boolean;
    lastSeenAt: string | null;
    receivingOrders: boolean;
    store: string | null;
    device: { status: string; tone: string; id: string; lastSynced: string | null } | null;
    todayShift: { name: string | null; window: string | null; status: string; startedAt: string | null; completedAt: string | null } | null;
    orders: {
      active: number;
      completedToday: number;
      current: { orderId: string; status: string; assignedAt: string | null; startedAt: string | null } | null;
    };
  } | null;
  live: {
    onDuty: boolean;
    checkInAt: string | null;
    /** Shift time since check-in, running through breaks. */
    shiftSeconds: number;
    /** Shift time minus break overrun. */
    workedSeconds: number;
    shiftWindow: string | null;
    break: PickerBreakStatus | null;
  };
  summary: {
    daysPresent: number;
    halfDays: number;
    absentDays: number;
    lateDays: number;
    workedMinutes: number;
    overtimeMinutes: number;
    breakMinutes: number;
    breakOverrunMinutes: number;
    overrunBreaks: number;
    ordersPicked: number;
    unitsPicked: number;
    avgPickSeconds: number | null;
    onTimePct: number | null;
  };
  calendar: PickerCalendarDay[];
  sessions: PickerSession[];
  orders: PickerPickOrder[];
}

export interface DirectoryService {
  list(kind: WorkerKind): Promise<WorkforcePerson[]>;
  getById(kind: WorkerKind, id: string): Promise<PickerDetail>;
  /** Picker-only month view: attendance calendar, sessions, breaks, OT and HSD pick history. */
  getActivity(id: string, month?: string): Promise<PickerActivity>;
  /** Active HSD operators that can be linked to this picker. */
  listHhdOperators?(forPickerId: string, q?: string): Promise<HhdOperatorOption[]>;
  linkHhd?(pickerId: string, hhdUserId: string): Promise<{ pickerId: string; hhdUserId: string }>;
  unlinkHhd?(pickerId: string): Promise<{ pickerId: string; hhdUserId: null }>;
  /** `note` is the suspension reason (required by the API when suspending). */
  setStatus(kind: WorkerKind, id: string, status: Badge, tab: string, note?: string): Promise<WorkforcePerson>;
  listHubs(): Promise<Array<{ id: string; name: string; address: string | null }>>;
  setHub(kind: WorkerKind, id: string, hubId: string): Promise<void>;
  decideHubChange(kind: WorkerKind, id: string, decision: "approve" | "reject", note?: string): Promise<void>;
}
