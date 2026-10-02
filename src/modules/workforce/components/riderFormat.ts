export function inr(n: number | null | undefined): string {
  return `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;
}

export function hm(minutes: number | null | undefined): string {
  const safe = Math.max(0, Math.round(Number(minutes) || 0));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h <= 0) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

const IST = { timeZone: "Asia/Kolkata" } as const;

export function dateTime(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { ...IST, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function dateOnly(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { ...IST, day: "2-digit", month: "short", year: "numeric" });
}

export function timeOnly(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-IN", { ...IST, hour: "2-digit", minute: "2-digit" });
}

export function dayTitle(key: string): string {
  return new Date(`${key}T00:00:00+05:30`).toLocaleDateString("en-IN", { ...IST, weekday: "short", day: "2-digit", month: "short" });
}

export function humanize(s: string | null | undefined): string {
  if (!s) return "—";
  const t = String(s).replace(/[_-]+/g, " ").toLowerCase().trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
