import type { Badge } from "@/types/common";

/** An admin user on the `users` directory board, with the access their dashboard login grants. */
export interface SystemUser {
  id: string;
  /** Public code, e.g. USR-K7M2PQ. */
  uniqueId?: string;
  name: string;
  role: string;
  department?: string;
  /** Locations the user's data is limited to, e.g. "All locations" or store names. */
  scope: string;
  email: string;
  /** "12 of 40" — modules the role can open. */
  moduleCount: string;
  /** Count of delete / approve / reject / refund / cancel / manage grants. */
  sensitiveRights: string;
  lastLogin: string;
  lastLoginAt: string | null;
  status: Badge;
  accountStatus: "active" | "deactivated";
  /** Has a dashboard login (can sign in). */
  hasLogin: boolean;
  /** Why the account needs an access review, or null. */
  reviewReason: string | null;
}

export interface UserActivityEvent {
  id: string;
  action: string;
  label: string;
  module: string;
  entity: string;
  /** `by` = the user did it; `on` = done to their account. */
  direction: "by" | "on";
  severity: "info" | "warning" | "error" | "critical";
  ipAddress: string;
  at: string;
}

export interface UserAccessList {
  user: { id: string; uniqueId: string; name: string; email: string; role: string };
  scope: string;
  generatedAt: string;
  modules: Array<{ id: string; label: string; group: string; actions: string[]; sensitive: string[] }>;
}

/** One business/warehouse/dark-store/order-rule/master-data setting row (`settings`). `tab` is
 * the group it's shown under — a Card-per-group layout, not a flat table. */
export interface SettingItem {
  id: string;
  name: string;
  scope: string;
  value: string;
  appliesTo: string;
  owner: string;
  lastChanged: string;
  changedBy: string;
  status: Badge;
  tab: "Business" | "Warehouse" | "Dark store" | "Order rules" | "Master data";
}

/** One report in the `reports` catalog index — NOT the 5 rpt-* detail pages, which stay generic
 * tables. `format` is a "CSV" / "PDF" / "CSV / PDF" string, split for badge display. */
export interface ReportCatalogItem {
  id: string;
  name: string;
  scope: string;
  period: string;
  metric: string;
  change: string;
  owner: string;
  format: string;
  status: Badge;
  tab: "Operations" | "Supply chain" | "Sales" | "Inventory" | "Rider" | "Finance";
}
