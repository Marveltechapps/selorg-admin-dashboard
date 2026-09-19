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
  /** Non-null when picker is in a DIFFERENT shift — admin can "Move" them */
  currentShift?: string | null;
}

export interface RosterService {
  list(date?: string): Promise<RosterListResult>;
  availablePickers(shiftName: string): Promise<AvailablePicker[]>;
  assign(pickerId: string, shiftName: string, shiftTime?: string, rosterDate?: string): Promise<void>;
  remove(pickerId: string, shiftName: string): Promise<void>;
  approveSwap(id: string): Promise<RosterEntry>;
  fillGap(id: string): Promise<RosterEntry>;
}
