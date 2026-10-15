import type { Badge } from "@/types/common";

/** A queued or in-flight order in the `picking` progress layout — "Picking queue", "Packing" and
 * "Exceptions" tabs all share this shape (columns: Order, Store, Picker, Items, Picked, Started,
 * Elapsed, Status from workspace/data/darkstores.ts). */
export interface PickingOrder {
  id: string; // order id, e.g. SEL-104815
  store: string;
  picker: string;
  items: number;
  picked: number;
  started: string;
  elapsed: string;
  status: Badge;
  /** Derived from the handheld pick ticket — the admin page only observes it. */
  stage: PickingStage;
  tab: "Picking queue" | "Picked" | "Exceptions";
  createdAt?: string; // ISO date-time from API, used for day-based client-side filtering
}

export type PickingStage = "Pending pick" | "In picking" | "Picked";

/** A picker's shift stats row — "Picker performance" tab, read-only. */
export interface PickerPerformance {
  picker: string;
  store: string;
  shift: string;
  orders: string;
  items: string;
  accuracy: string;
  avgTime: string;
  status: Badge;
}

/** An order on the Packed & Racked board — "Racked", "Rider picked", and "Exceptions". */
export interface Bag {
  id: string;
  barcode: string;
  order: string;
  store: string;
  picker: string;
  pickerId: string;
  riderId: string;
  riderName: string;
  scanned: number;
  total: number;
  rack: string;
  status: Badge;
  tab: "Racked" | "Rider picked" | "Exceptions";
  createdAt?: string;
}

/** An order sitting on a staging rack after the picker scans the rack barcode. */
export interface RackPlacement {
  rackCode: string;
  slotNumber: number;
  orderId: string;
  pickerId: string;
  picker: string;
}
export interface DsRack {
  id: string;
  rackId: string;
  name: string;
  rackIdentifier: string;
  darkStoreId: string;
  barcode: string;
  store: string;
  darkStoreCode: string;
  zone: string;
  capacity: number;
  occupied: number;
  available: number;
  statusRaw: string;
  labelPrinted: boolean;
  placements?: RackPlacement[];
  status: Badge;
  createdAt?: string;
  updatedAt?: string;
}

/** A dark store's rack rollup — `racks` "By store" tab. Read-only. */
export interface DsRackStoreSummary {
  store: string;
  rackCount: string;
  zones: string;
  capacity: number;
  occupied: number;
  available: number;
  status: Badge;
}

/** SKU-level stock row for the `store-inv` inventory layout — same shape family as
 * WhInventoryRow (warehouse) but scoped to a dark store, with a picked-today counter instead of
 * a warehouse location. Read-only. */
export interface DsInventoryRow {
  id: string;
  tab: string;
  sku: string;
  product: string;
  store: string;
  available: string;
  reserved: string;
  pickedToday: string;
  source: string;
  status: Badge;
}

/** A dark store comparison card — `stores` sites layout, "All stores" tab (columns: Store,
 * Manager, Hours, Capacity, Active orders, Pickers, Inventory, Status). Read-only. */
export interface StoreTeamMember {
  id: string;
  name: string;
  role: "manager" | "picker" | "rider";
  source: "login" | "store_staff" | "picker_app" | "handheld";
  contact: string;
  shift: string | null;
  active: boolean;
  online: boolean;
  onBreak?: boolean;
}

export interface DarkStoreCard {
  id: string;
  store: string;
  code: string;
  city: string;
  manager: string;
  hours: string;
  capacityPct: number | null;
  activeOrders: string;
  picking: string;
  packing: string;
  delivering: string;
  pickers: string;
  pickersOnline: string;
  staff: string;
  deliveryBoys: string;
  ridersOnline: string;
  skuCount: string;
  team: StoreTeamMember[];
  inventory: Badge;
  status: Badge;
}
