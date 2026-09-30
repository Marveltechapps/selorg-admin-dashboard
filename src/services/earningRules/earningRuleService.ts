import type { EarningRule } from "@/types/earningRule";

export type EarningRuleAction =
  | "Submit for approval"
  | "Approve rule"
  | "Schedule rule"
  | "Resolve conflict"
  | "Expire rule";

export interface CreateEarningRuleInput {
  name: string;
  appliesTo: "Rider" | "Picker";
  component: string;
  condition: string;
  amount: string;
  scope: string;
}

export interface EarningRuleService {
  list(): Promise<EarningRule[]>;
  create(input: CreateEarningRuleInput): Promise<EarningRule>;
  applyAction(id: string, action: EarningRuleAction): Promise<EarningRule>;
  remove(id: string): Promise<void>;
}
