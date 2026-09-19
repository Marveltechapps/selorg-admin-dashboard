import type { ShiftTemplate } from "@/types/workforce";

export interface CreateShiftTemplateInput {
  name: string;
  appliesTo: "Picker" | "Rider";
  hours: string;
  days: string;
  breakTime: string;
  headcountTarget: string;
  scope: string;
}

export interface ShiftsService {
  list(): Promise<ShiftTemplate[]>;
  create(input: CreateShiftTemplateInput): Promise<ShiftTemplate>;
  /** Flips a Draft template to Active. */
  activate(id: string): Promise<ShiftTemplate>;
  update(id: string, patch: Partial<Pick<ShiftTemplate, "hours" | "days" | "breakTime" | "headcountTarget">>): Promise<ShiftTemplate>;
  duplicate(id: string): Promise<ShiftTemplate>;
  remove(id: string): Promise<void>;
}
