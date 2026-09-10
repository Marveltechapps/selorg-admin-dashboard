import type { WorkspaceRow } from "@/types/common";

export interface ApiRole {
  _id: string;
  name: string;
  scope?: string;
  userCount?: number;
  moduleCount?: number;
  sensitiveRights?: string;
  twoFactorRequired?: boolean;
  updatedAt?: string;
  status?: string;
}

export interface RolesKpis {
  total: number;
  withRefundRights: number;
  withApproveRights: number;
  changesLast30d: number;
  underReview: number;
}

export interface RolesService {
  listRoles(): Promise<ApiRole[]>;
  getKpis(): Promise<RolesKpis>;
}

export function roleToRow(r: ApiRole): WorkspaceRow {
  const updated = r.updatedAt
    ? new Date(r.updatedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
    : "—";
  const status = r.status === "active" ? { label: "Active", tone: "green" as const }
    : r.status === "system" ? { label: "System", tone: "blue" as const }
    : { label: "Review", tone: "amber" as const };
  return [
    r.name,
    r.scope ?? "Global",
    String(r.userCount ?? 0),
    String(r.moduleCount ?? "—"),
    r.sensitiveRights ?? "—",
    r.twoFactorRequired ? "Required" : "Optional",
    updated,
    status,
  ];
}
