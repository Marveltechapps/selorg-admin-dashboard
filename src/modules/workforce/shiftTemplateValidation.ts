export interface ShiftTemplateDraft {
  name: string;
  hours: string;
  days: string;
  dates: string[];
  breakTime: string;
  headcountTarget: string;
  scope: string;
}

const HOURS = /^(\d{1,2}):(\d{2})\s*(?:-|–|—|to)\s*(\d{1,2}):(\d{2})$/i;
const DAY = /^(sun|mon|tue|wed|thu|fri|sat)[a-z]*$/;

function shiftMinutes(hours: string): number | null {
  const m = hours.trim().match(HOURS);
  if (!m) return null;
  const [h1, m1, h2, m2] = [m[1], m[2], m[3], m[4]].map(Number) as [number, number, number, number];
  if (h1 > 23 || h2 > 23 || m1 > 59 || m2 > 59) return null;
  const diff = h2 * 60 + m2 - (h1 * 60 + m1);
  if (diff === 0) return 0;
  return diff > 0 ? diff : diff + 1440;
}

function daysValid(days: string): boolean {
  const s = days.trim().toLowerCase();
  if (/^(daily|every ?day|all days|weekdays?|weekends?)$/.test(s)) return true;
  return s.split(/[,/&]|\band\b/).every((part) => {
    const ends = part.split(/[-–—]|\bto\b/).map((p) => p.trim()).filter(Boolean);
    return ends.length >= 1 && ends.length <= 2 && ends.every((e) => DAY.test(e));
  });
}

/** Mirrors the server's template validation; null when the draft can be saved. */
export function shiftTemplateProblem(d: ShiftTemplateDraft, selectedDatesLabel: string): string | null {
  const name = d.name.trim();
  if (name.length < 3) return "Template name must be at least 3 characters";
  if (name.length > 60) return "Template name can be at most 60 characters";
  const minutes = shiftMinutes(d.hours);
  if (minutes === null) return "Hours must look like 06:00 – 14:00 (24-hour clock)";
  if (minutes === 0) return "Shift start and end cannot be the same time";
  if (d.days === selectedDatesLabel) {
    if (d.dates.length === 0) return "Pick at least one date for this shift";
  } else if (!daysValid(d.days)) {
    return "Days must be like Mon–Sun, Mon–Fri, Sat, Sun, Weekdays or Daily";
  }
  const br = d.breakTime.trim().match(/^(\d{1,3})\s*(m|min|mins|minutes)?$/i);
  if (!br || Number(br[1]) > 120) return "Break must be 0–120 minutes, e.g. 30 min";
  if (Number(br[1]) >= minutes) return "Break must be shorter than the shift";
  const head = Number(d.headcountTarget.trim().match(/^\d+/)?.[0]);
  if (!Number.isInteger(head) || head < 1 || head > 500) return "Headcount target must start with a number from 1 to 500, e.g. 8 per store";
  if (d.scope.trim().length < 2) return "Scope is required, e.g. All dark stores";
  return null;
}
