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
 * `scan-history`, `audit`, `users`, `settings`, `reports`, and the 5 `rpt-*` analytics pages
 * are deliberately omitted — each has its own bespoke module page registered in BUILT_PAGES.
 */
export const WORKSPACE_MODULE_IDS: ModuleId[] = [
  "inbound-asn",
  "wh-transfer",
  "wh-transfer-approve",
  "wh-audit",
  "ds-audit",
  "barcodes",
  "bulk-orders",
  "bulk-dispatch",
  "bulk-track",
  "deliveries",
  "bd-overview",
  "bd-queue",
  "bd-batches",
  "bd-route",
  "bd-track",
  "bd-ops",
  "bd-exceptions",
];
