import type { ShiftTemplate } from "@/types/workforce";

export interface ShiftsService {
  list(): Promise<ShiftTemplate[]>;
  /** Flips a Draft template to Active. */
  activate(id: string): Promise<ShiftTemplate>;
  update(id: string, patch: Partial<Pick<ShiftTemplate, "hours" | "days" | "breakTime" | "headcountTarget">>): Promise<ShiftTemplate>;
  duplicate(id: string): Promise<ShiftTemplate>;
  remove(id: string): Promise<void>;
}
