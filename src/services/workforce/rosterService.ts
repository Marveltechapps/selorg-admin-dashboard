import type { RosterEntry, RosterKpis } from "@/types/workforce";

export interface RosterListResult {
  entries: RosterEntry[];
  kpis: RosterKpis;
}

export interface AvailablePicker {
  id: string;
  name: string;
  phone: string | null;
  location: string;
  alreadyAssigned: boolean;
  /** Another not-yet-started shift the picker holds that day — admin can "Move" them here. */
  currentShift?: string | null;
  currentShiftId?: string | null;
  /** Working another shift right now; cannot be assigned or moved. */
  busy?: boolean;
}

export interface RosterService {
  list(date?: string): Promise<RosterListResult>;
  availablePickers(shiftId: string): Promise<AvailablePicker[]>;
  assign(shiftId: string, pickerId: string): Promise<void>;
  swap(pickerId: string, fromShiftId: string, toShiftId: string): Promise<void>;
  remove(shiftId: string, pickerId: string, reason?: string): Promise<void>;
  /** Notifies pickers booked on the slot; returns how many were reminded. */
  remind(shiftId: string): Promise<number>;
  approveSwap(id: string): Promise<RosterEntry>;
}
