import type { Badge } from "@/types/common";

/** A single rack within a warehouse zone (hierarchy layout, `wh`). */
export interface WhRack {
  id: string;
  bins: number;
  used: number;
  skus: number;
  note: string;
}

/** A warehouse zone — Zone A–D plus Quarantine — each holding a handful of racks. */
export interface WhZone {
  zone: string;
  desc: string;
  cap: number;
  used: number;
  racks: WhRack[];
}

/** One occupied bin's contents, shown in the rack detail bin grid. */
export interface BinItem {
  sku: string;
  name: string;
  batch: string;
  expiry: string;
  qty: string;
  status: string;
}

/** SKU-level stock row for the `wh-inv` inventory layout. */
export interface WhInventoryRow {
  id: string;
  tab: string;
  sku: string;
  product: string;
  batch: string;
  expiry: string;
  available: string;
  reserved: string;
  location: string;
  status: Badge;
}

/** A goods receipt (GRN) in the `inbound` receiving queue. */
export interface Grn {
  id: string;
  supplier: string;
  sku: string;
  expected: string;
  received: string;
  accepted: string;
  rejected: string;
  status: Badge;
}

/** One line item within a GRN's detail (from RECEIVE_LINES). */
export interface ReceiveLine {
  sku: string;
  name: string;
  batch: string;
  expected: number;
  received: number;
  accepted: number;
  rejected: number;
}

/** A putaway task in the `putaway` assign layout — queued or confirmed. */
export interface PutawayTask {
  id: string;
  grn: string;
  sku: string;
  quantity: string;
  batch: string;
  suggested: string;
  assigned: string;
  status: Badge;
}

/** A warehouse → dark store stock transfer, shown as a kanban card in `transfers`. */
export interface Transfer {
  id: string;
  toStore: string;
  priority: string;
  requested: string;
  approved: string;
  dispatched: string;
  received: string;
  status: Badge;
}
