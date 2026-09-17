import type { Role } from "@/types/auth";

export type ModuleId =
  | "dashboard"
  | "orders"
  | "order-detail"
  | "picking"
  | "bags"
  | "racks"
  | "stores"
  | "store-inv"
  | "scan-history"
  | "customers"
  | "support"
  | "returns"
  | "payments"
  | "catalog"
  | "categories"
  | "promotions"
  | "cms"
  | "cms-home"
  | "cms-media"
  | "cms-cal"
  | "wh"
  | "wh-inv"
  | "inbound"
  | "putaway"
  | "transfers"
  | "vendors"
  | "riders"
  | "zones"
  | "rider-approvals"
  | "picker-approvals"
  | "rider-dir"
  | "picker-dir"
  | "rider-earn"
  | "picker-earn"
  | "payout-kyc"
  | "earn-rules"
  | "payouts"
  | "shifts"
  | "roster"
  | "rider-support"
  | "picker-support"
  | "exceptions"
  | "scanner"
  | "notifications"
  | "audit"
  | "rpt-overall"
  | "rpt-sales"
  | "rpt-ops"
  | "rpt-people"
  | "rpt-customer"
  | "reports"
  | "users"
  | "roles"
  | "settings"
  | "integrations"
  | "account";

export interface NavItem {
  id: ModuleId;
  label: string;
  /** Static count shown in the approved design; real counts are wired up per-module as data lands. */
  defaultCount?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
  /**
   * Roles allowed to see this group. `null` = every role.
   * The approved design's NAV table references "Content Manager" and "Vendor Manager" on two
   * groups, but the canonical 8-role set (from the Roles & Permissions screen) has neither —
   * reconciled here to Catalog Manager and Warehouse Manager respectively, the closest-scoped
   * role that already exists.
   */
  roles: Role[] | null;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Command Centre",
    items: [{ id: "dashboard", label: "Operations Dashboard" }],
    roles: null,
  },
  {
    label: "Fulfilment",
    items: [
      { id: "orders", label: "Orders", defaultCount: "142" },
      { id: "picking", label: "Picking", defaultCount: "23" },
      { id: "bags", label: "Bags & Packing", defaultCount: "38" },
      { id: "racks", label: "Staging Racks", defaultCount: "42" },
      { id: "stores", label: "Dark Stores" },
      { id: "store-inv", label: "Store Inventory" },
    ],
    roles: [
      "Super Admin",
      "Operations Admin",
      "Dark Store Manager",
      "Customer Support",
      "Warehouse Manager",
    ],
  },
  {
    label: "Customers",
    items: [
      { id: "customers", label: "Customers" },
      { id: "support", label: "Support", defaultCount: "64" },
      { id: "returns", label: "Returns & Refunds" },
      { id: "payments", label: "Payments & Finance" },
    ],
    roles: ["Super Admin", "Customer Support", "Finance Admin", "Operations Admin"],
  },
  {
    label: "Catalog & Content",
    items: [
      { id: "catalog", label: "Products" },
      { id: "categories", label: "Categories", defaultCount: "132" },
      { id: "promotions", label: "Promotions" },
      { id: "cms", label: "Content Pipeline", defaultCount: "58" },
      { id: "cms-home", label: "Home Page Builder" },
      { id: "cms-media", label: "Media Library", defaultCount: "112" },
      { id: "cms-cal", label: "Content Calendar" },
    ],
    roles: ["Super Admin", "Catalog Manager", "Operations Admin"],
  },
  {
    label: "Supply Chain",
    items: [
      { id: "wh", label: "Central Warehouse" },
      { id: "wh-inv", label: "Warehouse Inventory" },
      { id: "inbound", label: "Receiving", defaultCount: "4" },
      { id: "putaway", label: "Putaway" },
      { id: "transfers", label: "Transfers", defaultCount: "9" },
      { id: "vendors", label: "Vendors", defaultCount: "12" },
    ],
    roles: ["Super Admin", "Operations Admin", "Warehouse Manager"],
  },
  {
    label: "Delivery",
    items: [
      { id: "riders", label: "Riders & Live" },
      { id: "zones", label: "Zones & Maps" },
    ],
    roles: ["Super Admin", "Operations Admin", "Rider Manager"],
  },
  {
    label: "Workforce",
    items: [
      { id: "rider-approvals", label: "Rider Approvals", defaultCount: "6" },
      { id: "picker-approvals", label: "Picker Approvals", defaultCount: "4" },
      { id: "rider-dir", label: "Rider Directory", defaultCount: "54" },
      { id: "picker-dir", label: "Picker Directory", defaultCount: "26" },
      { id: "rider-earn", label: "Rider Earnings" },
      { id: "picker-earn", label: "Picker Earnings" },
      { id: "payout-kyc", label: "Payout Verification" },
      { id: "earn-rules", label: "Earning Rules", defaultCount: "9" },
      { id: "shifts", label: "Shift Templates", defaultCount: "6" },
      { id: "roster", label: "Roster & Assignment" },
      { id: "rider-support", label: "Rider Support", defaultCount: "11" },
      { id: "picker-support", label: "Picker Support", defaultCount: "7" },
    ],
    roles: [
      "Super Admin",
      "Operations Admin",
      "Rider Manager",
      "Finance Admin",
      "Customer Support",
    ],
  },
  {
    label: "Monitoring",
    items: [
      { id: "exceptions", label: "Exception Centre", defaultCount: "7" },
      { id: "scanner", label: "Scanner Operations" },
      { id: "notifications", label: "Alerts", defaultCount: "7" },
      { id: "audit", label: "Audit Logs" },
    ],
    roles: null,
  },
  {
    label: "Analytics",
    items: [
      { id: "rpt-overall", label: "Overall Report" },
      { id: "rpt-sales", label: "Sales Report" },
      { id: "rpt-ops", label: "Operations Report" },
      { id: "rpt-people", label: "Employee Report" },
      { id: "rpt-customer", label: "Customer Report" },
      { id: "reports", label: "All Reports" },
    ],
    roles: null,
  },
  {
    label: "System",
    items: [
      { id: "users", label: "Users", defaultCount: "41" },
      { id: "roles", label: "Roles & Permissions", defaultCount: "8" },
      { id: "settings", label: "Settings" },
      { id: "integrations", label: "Integrations" },
    ],
    roles: null,
  },
];

export const MODULE_BREADCRUMBS: Record<ModuleId, [string, string]> = {
  dashboard: ["Overview", "Command Center"],
  orders: ["Orders", "All Orders"],
  "order-detail": ["Orders", "Order Detail"],
  exceptions: ["Orders", "Order Exceptions"],
  returns: ["Orders", "Returns & Refunds"],
  wh: ["Central Warehouse", "Warehouse Dashboard"],
  "wh-inv": ["Central Warehouse", "Warehouse Inventory"],
  inbound: ["Central Warehouse", "Inbound / Receiving"],
  putaway: ["Central Warehouse", "Putaway & Storage"],
  transfers: ["Central Warehouse", "Warehouse → Dark Store Transfers"],
  stores: ["Dark Stores", "Dark Stores"],
  "store-inv": ["Dark Stores", "Dark Store Inventory"],
  picking: ["Dark Stores", "Picking & Packing"],
  bags: ["Dark Stores", "Bags & Packing"],
  racks: ["Dark Stores", "Dark Store Staging Racks"],
  "scan-history": ["Dark Stores", "Barcode Scan Activity"],
  scanner: ["Dark Stores", "Scanner / HSD Operations"],
  catalog: ["Catalog", "Products"],
  promotions: ["Catalog", "Pricing & Promotions"],
  categories: ["Catalog & Content", "Categories"],
  "rider-approvals": ["Workforce", "Rider Approvals"],
  "picker-approvals": ["Workforce", "Picker Approvals"],
  "rider-dir": ["Workforce", "Rider Directory"],
  "picker-dir": ["Workforce", "Picker Directory"],
  "rider-earn": ["Workforce", "Rider Earnings"],
  "picker-earn": ["Workforce", "Picker Earnings"],
  "payout-kyc": ["Workforce", "Bank & UPI Verification"],
  "earn-rules": ["Workforce", "Earning Rules"],
  payouts: ["Workforce", "Weekly Payout Runs"],
  shifts: ["Workforce", "Shift Templates"],
  roster: ["Workforce", "Roster & Assignment"],
  "rider-support": ["Workforce", "Rider Support"],
  "picker-support": ["Workforce", "Picker Support"],
  cms: ["Catalog & Content", "Content Pipeline"],
  "cms-home": ["Catalog & Content", "Home Page Builder"],
  "cms-media": ["Catalog & Content", "Media Library"],
  "cms-cal": ["Catalog & Content", "Content Calendar"],
  vendors: ["Supply Chain", "Vendors"],
  riders: ["Delivery", "Riders & Live Delivery"],
  zones: ["Delivery", "Zones & Maps"],
  customers: ["Commerce", "Customers"],
  payments: ["Commerce", "Payments & Finance"],
  support: ["Commerce", "Support / CX"],
  reports: ["System", "Reports & Analytics"],
  notifications: ["System", "Notifications"],
  account: ["Account", "Account Settings"],
  "rpt-overall": ["Overview", "Overall Business Report"],
  "rpt-sales": ["Overview", "Sales Report"],
  "rpt-ops": ["Overview", "Operations Report"],
  "rpt-people": ["Overview", "Employee & User Report"],
  "rpt-customer": ["Overview", "Customer Report"],
  users: ["System", "Admin Users"],
  roles: ["System", "Roles & Permissions"],
  audit: ["System", "Audit Logs"],
  settings: ["System", "Settings & Master Data"],
  integrations: ["System", "Integrations & System Health"],
};
