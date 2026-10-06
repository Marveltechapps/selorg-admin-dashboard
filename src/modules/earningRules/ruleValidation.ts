export const PICKER_COMPONENTS = ["Fixed salary", "Overtime", "Incentive", "Deduction"];

export interface RuleDraft {
  name: string;
  appliesTo: "Picker" | "Rider";
  component: string;
  condition: string;
  amount: string;
  scope: string;
}

function numberIn(amount: string, re: RegExp): number | null {
  const match = amount.replace(/,/g, "").match(re);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isFinite(value) ? value : null;
}

/** Mirrors the server's rule validation so the form can explain problems before saving. */
export function ruleProblem(d: RuleDraft): string | null {
  const len = (v: string, label: string, min: number, max: number) => {
    const n = v.trim().length;
    if (n < min) return n === 0 ? `${label} is required` : `${label} must be at least ${min} characters`;
    if (n > max) return `${label} can be at most ${max} characters`;
    return null;
  };
  const basic =
    len(d.name, "Rule name", 3, 80) ??
    len(d.component, "Component", 2, 60) ??
    len(d.condition, "Condition", 3, 200) ??
    len(d.amount, "Amount", 1, 60) ??
    len(d.scope, "Scope", 2, 60);
  if (basic) return basic;
  if (d.appliesTo === "Picker" && !PICKER_COMPONENTS.includes(d.component)) return `Pick a picker component: ${PICKER_COMPONENTS.join(", ")}`;

  const amount = d.amount.trim();
  const rupees = numberIn(amount, /₹\s*([\d.]+)/);
  const multiplier = numberIn(amount, /([\d.]+)\s*x\b/i);
  if (d.appliesTo === "Picker" && d.component === "Fixed salary") {
    return rupees != null && rupees >= 1000 && rupees <= 500000 ? null : "Fixed salary must be between ₹1,000 and ₹5,00,000, e.g. ₹13,000";
  }
  if (d.appliesTo === "Picker" && d.component === "Overtime") {
    if (multiplier != null) return multiplier >= 1 && multiplier <= 5 ? null : "Overtime multiplier must be between 1x and 5x";
    const perHour = /per\s*hour|\/\s*hr|\/\s*h\b/i.test(amount) ? rupees : null;
    return perHour != null && perHour > 0 && perHour <= 5000 ? null : "Overtime must be like 1.5x or ₹75 per hour";
  }
  const value = rupees ?? multiplier ?? numberIn(amount, /([\d.]+)\s*%/);
  return value != null && value > 0 ? null : "Amount must include a value, e.g. ₹32, ₹6 per km, 1.5x or 10%";
}
