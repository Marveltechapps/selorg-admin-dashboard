import type { EarningRule } from "@/types/earningRule";

export interface RulePreview {
  isPerUnit: boolean;
  unit?: string;
  rate?: number;
  flatAmount?: string;
  compute: (units: number) => number;
}

const PER_UNIT_RE = /^₹([\d.]+) per (\w+)$/;
const MULTIPLIER_RE = /^([\d.]+)\s*x$/i;
const STANDARD_MONTH_HOURS = 26 * 9;

/** Parses the rule's own configured amount string. Shapes: a flat amount, "₹X per unit",
 * or an overtime multiplier such as "1.5x" priced from the fixed monthly salary. */
export function parseRuleAmount(rule: EarningRule, monthlySalary = 13_000): RulePreview {
  const perHour = PER_UNIT_RE.exec(rule.amount);
  if (perHour) {
    const rate = Number(perHour[1]);
    const unit = perHour[2];
    return { isPerUnit: true, unit, rate, compute: (units) => Math.round(units * rate * 100) / 100 };
  }
  const multiplier = MULTIPLIER_RE.exec(rule.amount.trim());
  if (multiplier) {
    const factor = Number(multiplier[1]);
    const hourly = monthlySalary / STANDARD_MONTH_HOURS;
    return {
      isPerUnit: true,
      unit: "OT hours",
      rate: Math.round(hourly * factor * 100) / 100,
      compute: (units) => Math.round(units * hourly * factor),
    };
  }
  const flat = Number(rule.amount.replace(/[₹,]/g, ""));
  return {
    isPerUnit: false,
    flatAmount: rule.amount,
    compute: () => (Number.isFinite(flat) ? flat : 0),
  };
}
