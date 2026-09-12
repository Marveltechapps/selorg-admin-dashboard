import type { ModuleId } from "@/constants/nav";

/**
 * Static list of module ids served by the shared Workspace template — mirrors the keys of
 * WORKSPACE_CONFIGS (workspaceData.ts) without importing that data eagerly. The router needs
 * this list to build routes at startup; the actual config data should only load when a
 * lazy-loaded WorkspaceModulePage chunk is visited, not bundled into the app shell.
 *
 * `wh`, `wh-inv`, `inbound`, `putaway`, `transfers`, `picking`, `bags`, `racks`, `store-inv`,
 * `stores`, `catalog`, `customers`, `support`, `promotions`, `rider-dir`, `picker-dir`,
 * `rider-earn`, `picker-earn`, `payouts`, `shifts`, `roster`, `exceptions`, `scanner`,
 * `scan-history`, `audit`, `users`, `settings` and `reports` are deliberately omitted — each now
 * has its own bespoke module (src/modules/warehouse, src/modules/darkstore, src/modules/catalog,
 * src/modules/commerce, src/modules/workforce, src/modules/monitoring, src/modules/system)
 * matching the approved design's distinct per-route layout, so the generic table route is no
 * longer registered for them. The 5 rpt-* detail pages stay generic tables — out of scope.
 */
export const WORKSPACE_MODULE_IDS: ModuleId[] = [
  "rpt-overall",
  "rpt-sales",
  "rpt-ops",
  "rpt-people",
  "rpt-customer",
  "payments",
  "returns",
  "zones",
  "ds-request",
  "ds-receive",
  "ds-audit",
  "inbound-asn",
  "wh-approvals",
  "wh-transfer",
  "wh-transfer-approve",
  "wh-audit",
  "bulk-orders",
  "bulk-dispatch",
  "bulk-track",
  "vehicles",
  "deliveries",
  "bd-overview",
  "bd-queue",
  "bd-batches",
  "bd-route",
  "bd-track",
  "bd-ops",
  "bd-exceptions",
];
