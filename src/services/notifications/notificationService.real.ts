import { api } from "@/lib/apiClient";
import type { NotificationEntry } from "@/types/notificationRule";
import type { Badge, Tone, WorkspaceRow } from "@/types/common";
import type { NotificationService } from "./notificationService";

interface ApiTemplate {
  id?: string;
  _id?: string;
  name?: string;
  title?: string;
  category?: string;
  channels?: string[];
  priority?: string;
  status?: string | Badge;
  totalSent?: number;
  lastUsed?: string | null;
  kind?: NotificationEntry["kind"];
  trigger?: string;
  audience?: string;
  channel?: string;
  timing?: string;
  sent24h?: string;
  delivery?: string;
}

interface ApiRule {
  id?: string;
  _id?: string;
  name?: string;
  trigger?: string;
  templateName?: string;
  delay?: number;
  channels?: string[];
  status?: string | Badge;
  totalTriggered?: number;
  successRate?: number;
}

interface ApiChannel {
  channel?: string;
  sent?: number;
  deliveryRate?: number;
  status?: string | Badge;
}

interface ApiHistory {
  id?: string;
  templateName?: string;
  title?: string;
  userId?: string;
  userName?: string;
  channel?: string;
  status?: string | Badge;
  sentAt?: string;
  retryCount?: number;
  failureReason?: string;
  body?: string;
}

function asList<T>(res: T[] | { list?: T[] } | null | undefined): T[] {
  if (Array.isArray(res)) return res;
  return res?.list ?? [];
}

function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function statusBadge(status: unknown): Badge {
  if (status && typeof status === "object" && "label" in status && typeof (status as Badge).label === "string") {
    return status as Badge;
  }
  const raw = typeof status === "string" ? status.trim() : "";
  const key = raw.toLowerCase();
  const tone: Tone =
    key === "active" || key === "connected" || key === "delivered" || key === "sent" || key === "success" || key === "opened" || key === "clicked"
      ? "green"
      : key === "inactive" || key === "paused" || key === "pending" || key === "retrying" || key === "skipped"
        ? "amber"
        : key === "failed" || key === "bounced"
          ? "red"
          : "grey";
  return { label: raw ? titleCase(raw) : "Unknown", tone };
}

function channelsOf(channels?: string[]): string {
  if (!channels?.length) return "—";
  return channels.map((channel) => titleCase(channel)).join(" + ");
}

function idOf(row: { id?: string; _id?: string }, fallback: string): string {
  return String(row.id || row._id || fallback);
}

function mapTemplate(row: ApiTemplate, index: number): NotificationEntry {
  if (row.kind && row.status && typeof row.status === "object") {
    return row as NotificationEntry;
  }
  return {
    id: idOf(row, `template-${index}`),
    kind: "template",
    name: row.name || row.title || "Untitled template",
    trigger: row.trigger || titleCase(row.category || "General"),
    audience: row.audience || "Customer",
    channel: row.channel || channelsOf(row.channels),
    timing: row.timing || titleCase(row.priority || "Immediate"),
    sent24h: row.sent24h || String(row.totalSent ?? 0),
    delivery: row.delivery || (row.lastUsed ? `Last used ${new Date(row.lastUsed).toLocaleDateString("en-IN")}` : "Not sent yet"),
    status: statusBadge(row.status ?? "active"),
  };
}

function mapRule(row: ApiRule, index: number): NotificationEntry {
  const delay = Number(row.delay) || 0;
  return {
    id: idOf(row, `rule-${index}`),
    kind: "rule",
    name: row.name || "Untitled rule",
    trigger: titleCase(row.trigger || "Event"),
    audience: row.templateName || "Matching customers",
    channel: channelsOf(row.channels),
    timing: delay > 0 ? `After ${delay} min` : "Immediate",
    sent24h: String(row.totalTriggered ?? 0),
    delivery: row.successRate != null ? `${row.successRate}% success` : "—",
    status: statusBadge(row.status ?? "active"),
  };
}

function mapChannel(row: ApiChannel, index: number): NotificationEntry {
  const sent = row.sent ?? 0;
  return {
    id: `channel-${row.channel || index}`,
    kind: "channel",
    name: titleCase(row.channel || "Channel"),
    trigger: "Outbound",
    audience: "All apps",
    channel: titleCase(row.channel || "—"),
    timing: "—",
    sent24h: String(sent),
    delivery: sent > 0 ? `${row.deliveryRate ?? 0}% delivered` : "No traffic in 24h",
    status: statusBadge(row.status ?? (sent > 0 ? "connected" : "idle")),
  };
}

function mapHistory(row: ApiHistory | WorkspaceRow): WorkspaceRow {
  if (Array.isArray(row)) {
    const last = row[row.length - 1];
    if (last && typeof last === "object" && "label" in last) return row;
    return [...row.slice(0, -1), statusBadge(last)];
  }
  const sent = row.sentAt
    ? new Date(row.sentAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
    : "—";
  return [
    row.templateName || row.title || "Notification",
    row.userName || row.userId || "—",
    row.body || "—",
    titleCase(row.channel || "—"),
    sent,
    String(row.retryCount ?? 0),
    row.failureReason
      ? FAILURE_REASONS[row.failureReason] ?? titleCase(row.failureReason)
      : titleCase(typeof row.status === "string" ? row.status : "Sent"),
    statusBadge(row.status),
  ];
}

const FAILURE_REASONS: Record<string, string> = {
  fcm_not_configured: "Push service not configured on the server",
  fcm_send_failed: "Push provider rejected the send",
  no_device_token: "Recipient has no registered device",
  invalid_token: "Recipient's device token is invalid",
};

export const realNotificationService: NotificationService = {
  async list(): Promise<NotificationEntry[]> {
    const [templates, rules, channels] = await Promise.all([
      api.get<ApiTemplate[] | { list?: ApiTemplate[] }>("/api/v1/admin/notifications/templates"),
      api.get<ApiRule[] | { list?: ApiRule[] }>("/api/v1/admin/notifications/automation").catch(() => []),
      api.get<ApiChannel[] | { list?: ApiChannel[] }>("/api/v1/admin/notifications/channels").catch(() => []),
    ]);
    return [
      ...asList(templates).map(mapTemplate),
      ...asList(rules).map(mapRule),
      ...asList(channels).map(mapChannel),
    ];
  },

  async deliveryLog(): Promise<WorkspaceRow[]> {
    const res = await api.get<Array<ApiHistory | WorkspaceRow> | { list?: Array<ApiHistory | WorkspaceRow> }>(
      "/api/v1/admin/notifications/history",
    );
    return asList(res).map(mapHistory);
  },

  async setActive(id: string, active: boolean, kind: NotificationEntry["kind"] = "template"): Promise<NotificationEntry> {
    const status = active ? "active" : "inactive";
    const path =
      kind === "rule"
        ? `/api/v1/admin/notifications/automation/${id}`
        : `/api/v1/admin/notifications/templates/${id}`;
    await api.put(path, { status });
    return {
      id,
      kind: kind === "channel" ? "template" : kind,
      name: "",
      trigger: "",
      audience: "",
      channel: "",
      timing: "",
      sent24h: "",
      delivery: "",
      status: statusBadge(status),
    };
  },

  async sendTest(id: string): Promise<void> {
    await api.post(`/api/v1/admin/notifications/history/${id}/retry`);
  },
};
