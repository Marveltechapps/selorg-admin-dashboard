import type { ShiftTemplate } from "@/types/workforce";

export interface CreateShiftTemplateInput {
  name: string;
  appliesTo: "Picker" | "Rider";
  hours: string;
  days: string;
  dates?: string[];
  breakTime: string;
  headcountTarget: string;
  scope: string;
}

export type ShiftTemplatePatch = Partial<Pick<ShiftTemplate, "hours" | "days" | "dates" | "breakTime" | "headcountTarget">>;

export interface ShiftsService {
  list(): Promise<ShiftTemplate[]>;
  create(input: CreateShiftTemplateInput): Promise<ShiftTemplate>;
  /** Flips a Draft template to Active. */
  activate(id: string): Promise<ShiftTemplate>;
  update(id: string, patch: ShiftTemplatePatch): Promise<ShiftTemplate>;
  duplicate(id: string): Promise<ShiftTemplate>;
  remove(id: string): Promise<void>;
}
