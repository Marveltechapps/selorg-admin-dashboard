import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import type { AuditEvent } from "@/types/monitoring";

const TAB_MAP: Record<string, AuditEvent["tab"]> = {
  order: "Orders & refunds",
  refund: "Orders & refunds",
  payment: "Orders & refunds",
  delivery: "Orders & refunds",
  inventory: "Inventory",
  warehouse: "Inventory",
  stock: "Inventory",
  catalog: "Config",
  config: "Config",
  settings: "Config",
  user: "Access",
  role: "Access",
  access: "Access",
  auth: "Access",
  login: "Access",
  logout: "Access",
  session: "Access",
  permission: "Access",
};

const ROLES = ["Customer", "Picker", "Rider", "Admin"] as const;

function asRole(value: string): AuditEvent["role"] {
  return (ROLES as readonly string[]).includes(value) ? (value as AuditEvent["role"]) : "Admin";
}

function inferTab(module?: string, event?: string): AuditEvent["tab"] {
  const key = `${module ?? ""} ${event ?? ""}`.toLowerCase();
  for (const [k, v] of Object.entries(TAB_MAP)) {
    if (key.includes(k)) return v;
  }
  return "Config";
}

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  const nested = r["data"] ?? r["list"] ?? r["logs"] ?? r["events"];
  if (Array.isArray(nested)) return nested;
  if (nested && typeof nested === "object") {
    const inner = nested as Record<string, unknown>;
    const list = inner["data"] ?? inner["list"] ?? inner["logs"] ?? inner["events"];
    if (Array.isArray(list)) return list;
  }
  return [];
}

function text(value: unknown): string {
  if (value == null || value === "") return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

/**
 * Role-permission diffs store the entire previous and next catalogs as one JSON
 * array. That string has no spaces, so it overflows the row and paints over the
 * entries below. Keep short lists as-is and collapse the catalogs to a count.
 */
function containAuditText(value: string): string {
  if (!value || value.length < 160) return value;
  return value.replace(/\[(?:[^[\]]|"[^"]*")*\]/g, (raw) => {
    if (raw.length < 140) return raw;
    try {
      const items = JSON.parse(raw) as unknown;
      if (!Array.isArray(items)) return raw;
      const count = items.length;
      return `${count} item${count === 1 ? "" : "s"}`;
    } catch {
      return raw;
    }
  });
}

function formatWhen(value: unknown): string {
  const raw = text(value);
  if (!raw) return "—";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function diffText(entry: Record<string, unknown>, side: "old" | "new"): string {
  const direct = text(side === "old" ? entry["oldValue"] ?? entry["before"] : entry["newValue"] ?? entry["after"]);
  if (direct && direct !== "—") return direct;
  const changes = entry["changes"];
  if (!Array.isArray(changes) || changes.length === 0) return direct || "—";
  const parts = changes.map((change) => {
    const row = change as Record<string, unknown>;
    const field = text(row["field"] ?? row["key"]) || "field";
    const value = text(side === "old" ? row["oldValue"] ?? row["before"] : row["newValue"] ?? row["after"]) || "—";
    return `${field}: ${value}`;
  });
  return parts.join(" · ") || "—";
}

/** Event names arrive as `user_delete` or `login_success`; show them as words. */
function eventLabel(value: string): string {
  if (!/[_-]/.test(value) || /\s/.test(value)) return value;
  const words = value.replace(/[_-]+/g, " ").trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const SEVERITIES = ["info", "warning", "critical", "success"] as const;

export function useAuditLog() {
  const connected = useOpsConnection();
  return useQuery({
    queryKey: ["audit-log"],
    queryFn: async (): Promise<AuditEvent[]> => {
      const res = await api.get<unknown>("/api/v1/admin/audit/logs", { limit: 200 });
      return extract(res).map((entry, i) => {
        const e = (entry ?? {}) as Record<string, unknown>;
        const user = text(e["user"] ?? e["userName"] ?? e["adminUser"] ?? e["performedBy"]) || "System";
        const email = text(e["userEmail"]);
        return {
          id: text(e["_id"] ?? e["id"]) || `aud-${i}`,
          event: eventLabel(text(e["action"] ?? e["event"] ?? e["type"]) || "Event"),
          user: email && email !== user ? `${user} · ${email}` : user,
          module: text(e["module"] ?? e["resource"]) || "—",
          record: text(e["record"] ?? e["recordId"] ?? e["resourceId"] ?? e["entityId"] ?? e["targetId"]) || "—",
          oldValue: containAuditText(diffText(e, "old")),
          newValue: containAuditText(diffText(e, "new")),
          deviceIp: text(e["deviceIp"] ?? e["ipAddress"] ?? e["ip"]) || "—",
          time: formatWhen(e["createdAt"] ?? e["timestamp"] ?? e["time"]),
          role: asRole(text(e["role"])),
          details: containAuditText(text(e["details"] ?? e["description"])),
          tab: inferTab(text(e["module"]), text(e["action"] ?? e["event"])),
          severity: (SEVERITIES as readonly string[]).includes(text(e["severity"]))
            ? (text(e["severity"]) as AuditEvent["severity"])
            : undefined,
          at: text(e["createdAt"] ?? e["timestamp"] ?? e["time"]) || undefined,
        };
      });
    },
    staleTime: 0,
    refetchInterval: connected ? 30_000 : 10_000,
  });
}
