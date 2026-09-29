import type { ModuleId } from "@/constants/nav";

/**
 * Routes served by OpsModulePage — Bulk Delivery and Container Stalls only.
 * Live Deliveries stays on its existing page, so "deliveries" is not registered here.
 * routeIds.test.ts keeps this list in sync with the screen data.
 */
export const OPS_ROUTE_IDS: ModuleId[] = [
  "bd-overview",
  "bd-queue",
  "bd-batches",
  "bd-stops",
  "bd-route",
  "bd-track",
  "bd-ops",
  "bd-exceptions",
  "vehicles",
  "bulk-dispatch",
  // "bulk-track",
  "stall-overview",
  "stall-areas",
  "stalls",
  "stall-staff",
  "stall-conv",
  "stall-orders",
  "stall-ads",
  "stall-samples",
  "stall-incentives",
  "stall-earnings",
];
