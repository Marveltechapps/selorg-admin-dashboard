export const ROLES = [
  "Super Admin",
  "Operations Admin",
  "Warehouse Manager",
  "Dark Store Manager",
  "Rider Manager",
  "Customer Support",
  "Finance Admin",
  "Catalog Manager",
  "Stall Manager",
] as const;

export type Role = (typeof ROLES)[number];

/** Mirrors `RBAC_ACTIONS` in selorg-service `src/config/rbac.ts`. */
export const PERMISSION_ACTIONS = [
  "view",
  "create",
  "edit",
  "delete",
  "approve",
  "reject",
  "export",
  "import",
  "assign",
  "cancel",
  "refund",
  "publish",
  "manage",
] as const;

export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];

export type LocationType = "warehouse" | "darkstore";

/**
 * The location boundary the server has put this identity in. Mirrors the backend's `AdminScope`
 * and arrives from `/api/v1/admin/auth/me`. UX gating reads it to hide modules for a location
 * class the user has no access to; the backend enforces it regardless.
 */
export interface AdminScope {
  mode: "global" | "location";
  types: LocationType[];
  warehouseKeys: string[];
  storeIds: string[];
  primary: { type: LocationType; key: string } | null;
}

/** A location the user is scoped to, resolved to display values where the registry knows it. */
export interface ScopedLocation {
  key: string;
  code: string;
  name: string;
  type: LocationType;
}

/** A one-time sign-in code request; the code itself never reaches the browser. */
export interface OtpChallenge {
  challengeId: string;
  maskedPhone: string;
  expiresInSeconds: number;
  resendInSeconds: number;
  /** Client clock when the response arrived; the countdowns run from here. */
  receivedAt: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** `<module>.<action>` grants from `/api/v1/admin/auth/me`; `*` for Super Admin. */
  permissions?: string[];
  /** Human-readable scope label for the header, e.g. "Chennai Hub" or "All locations". */
  scope: string;
  /** The enforced location boundary. */
  locationScope: AdminScope;
  locations: ScopedLocation[];
  twoFactorEnabled: boolean;
  status: "active" | "invited" | "deactivated";
  /** Account-settings-only fields, shown on the Profile tab — populated with the design's literal
   * values for Arun K. (Super Admin), the default logged-in seed user; other roles fall back to
   * generic placeholders in the UI rather than invented specifics. */
  fullName?: string;
  phone?: string;
  scopeLabel?: string;
  employeeId?: string;
  /** Public code for this admin account, e.g. USR-K7M2PQ. */
  uniqueId?: string;
  reportingTo?: string;
  joined?: string;
}

export interface Session {
  user: AdminUser;
  role: Role;
}
