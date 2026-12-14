import type { Badge } from "@/types/common";
import type { WorkerKind } from "@/types/approval";

export type { WorkerKind };

/** A single approved rider or picker on the directory board (rider-dir / picker-dir). */
export interface WorkforcePerson {
  id: string;
  /** Public code, PKR-0001 for pickers and RDR-0001 for riders. */
  uniqueId?: string;
  kind: WorkerKind;
  name: string;
  locationLabel: string;
  location: string;
  contactLabel: string;
  contact: string;
  /** Rider only — vehicle + plate. */
  vehicle?: string;
  /** Kind-specific performance figures, e.g. Deliveries today / On-time / Rating for riders,
   * Orders today / Items today / Accuracy / Avg pick for pickers. */
  stats: { label: string; value: string }[];
  status: Badge;
  tab: string;
  /** True while the picker is online and picking. */
  isOnline?: boolean;
  /** ISO timestamp the current online session started. */
  onlineSince?: string | null;
  /** Scheduled shift name, shown while the picker is picking. */
  shiftName?: string;
  /** Scheduled shift window, e.g. "6:00 AM – 2:00 PM". */
  shiftTime?: string;
  onBreak?: boolean;
  breakStartedAt?: string | null;
  /** Seconds of finished breaks in the current session. */
  breakSecondsClosed?: number;
  /** Session break allowance; break time beyond it is overrun. */
  breakAllowanceSeconds?: number;
  /** Pending hub move, and the latest change while it should stay marked. */
  hubChange?: WorkerHubChange | null;
}

export interface WorkerHubChangeRequest {
  toHubKey: string;
  toHubName: string;
  fromHubName: string | null;
  reason: string;
  requestedAt: string;
}

export interface WorkerHubChangeNotice {
  fromHubName: string | null;
  toHubName: string;
  changedAt: string;
  source: "request" | "admin";
  acknowledged: boolean;
  denoted: boolean;
}

export interface WorkerHubChange {
  pending: boolean;
  request: WorkerHubChangeRequest | null;
  notice: WorkerHubChangeNotice | null;
}

/** One earning-ledger row (rider-earn / picker-earn). `tab` is the ledger view it belongs to —
 * the same earning can appear with a different status under a different view, matching how the
 * approved design's own per-tab tables work (dc.html workforce earnings tabs). */
export interface WorkforceEarning {
  id: string;
  kind: WorkerKind;
  ref: string;
  person: string;
  personLine?: string | null;
  /** Kind/tab-specific figures between the id and the net amount, e.g. Deliveries, Base,
   * Incentive, Deduction for riders; Orders, Items, Base, Incentive for pickers. */
  metrics: { label: string; value: string }[];
  net: string;
  status: Badge;
  tab: string;
}

/** One row of the combined weekly payout run, spanning both workforces (payouts). */
export interface PayoutRun {
  id: string;
  run: string;
  cycle: string;
  workforce: string;
  people: string;
  gross: string;
  deductions: string;
  net: string;
  status: Badge;
  tab: string;
  /** Monday (YYYY-MM-DD) of the week the run covers. */
  weekStart?: string;
  heldCount?: number;
  heldNet?: string;
  generatedBy?: string | null;
  generatedAt?: string;
  approvedBy?: string | null;
  approvedAt?: string | null;
}

export type PayoutWorkforce = "rider" | "picker";

/** One person's line inside a payout run. */
export interface PayoutRunLine {
  userId: string;
  name: string;
  phone: string | null;
  store: string | null;
  entries: number;
  gross: number;
  deductions: number;
  net: number;
  onHold: boolean;
  holdReason: string | null;
}

export interface PayoutRunDetail extends PayoutRun {
  lines: PayoutRunLine[];
}

/** A shift template (shifts) — canonical, one row per template; tab membership is computed. */
export interface ShiftTemplate {
  id: string;
  name: string;
  appliesTo: "Picker" | "Rider";
  hours: string;
  days: string;
  /** Specific `YYYY-MM-DD` dates the shift runs on; empty = repeats weekly on `days`. */
  dates?: string[];
  breakTime: string;
  headcountTarget: string;
  scope: string;
  status: Badge;
}

/** A shift x location staffing row on the roster board (roster). */
export interface RosterEntry {
  id: string;
  shift: string;
  location: string;
  assigned: string;
  target: string;
  confirmed: string;
  noShows?: string;
  gap: string;
  starts: string;
  hours?: string;
  days?: string;
  status: Badge;
  tab: string;
  /** The bookable slot (`picker_shifts`) this row is; the picker app shows the same slot. */
  shiftId?: string;
  warehouseKey?: string | null;
  slotStatus?: string;
  /** False once the slot has finished or been cancelled. */
  editable?: boolean;
  /** `status` is the booking state: ASSIGNED, STARTED or COMPLETED. */
  pickers?: { id: string; name: string; status?: string }[];
  pickerNames?: string[];
}

export interface RosterKpis {
  rosteredToday: number;
  confirmed: number;
  unfilled: number;
  noShows: number;
  slots: number;
  fillRate: number;
}
