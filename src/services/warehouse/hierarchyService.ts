import { api } from "@/lib/apiClient";
import type { WarehouseFloor, WhRack, WhStockItem, WhZone } from "@/types/warehouse";

const EMPTY_LIVE = { skus: 0, units: 0, reserved: 0, lowStock: 0, outOfStock: 0 };

function toItem(raw: Record<string, unknown>): WhStockItem {
  return {
    sku: String(raw["sku"] ?? ""),
    name: String(raw["name"] ?? raw["product"] ?? ""),
    qty: Number(raw["qty"] ?? raw["quantity"] ?? 0),
    reserved: Number(raw["reserved"] ?? raw["reservedQty"] ?? 0),
    status: String(raw["status"] ?? ""),
  };
}

function toRack(raw: Record<string, unknown>): WhRack {
  const items = Array.isArray(raw["items"]) ? raw["items"].map((item) => toItem(item as Record<string, unknown>)) : [];
  return {
    id: String(raw["id"] ?? raw["_id"] ?? raw["rackId"] ?? ""),
    bins: Number(raw["bins"] ?? raw["totalBins"] ?? raw["capacity"] ?? 0),
    used: Number(raw["used"] ?? raw["usedBins"] ?? raw["occupied"] ?? 0),
    skus: Number(raw["skus"] ?? raw["distinctSkus"] ?? raw["skuCount"] ?? items.length),
    note: String(raw["note"] ?? raw["description"] ?? ""),
    items,
  };
}

function toZone(raw: Record<string, unknown>): WhZone {
  return {
    zone: String(raw["name"] ?? raw["zone"] ?? raw["zoneName"] ?? "Zone"),
    desc: String(raw["description"] ?? raw["desc"] ?? raw["type"] ?? ""),
    cap: Number(raw["capacity"] ?? raw["cap"] ?? raw["totalBins"] ?? 0),
    used: Number(raw["used"] ?? raw["usedBins"] ?? raw["occupiedBins"] ?? 0),
    warehouseId: raw["warehouseId"] ? String(raw["warehouseId"]) : undefined,
    warehouseName: raw["warehouseName"] ? String(raw["warehouseName"]) : undefined,
    warehouseCode: raw["warehouseCode"] ? String(raw["warehouseCode"]) : undefined,
    racks: Array.isArray(raw["racks"]) ? raw["racks"].map((rack) => toRack(rack as Record<string, unknown>)) : [],
  };
}

export async function fetchWarehouseZones(warehouseId?: string): Promise<WarehouseFloor> {
  const res = await api.get<unknown>("/api/v1/warehouse/utilities/zones", {
    warehouseId: warehouseId || undefined,
  });
  if (Array.isArray(res)) {
    return { warehouses: [], live: EMPTY_LIVE, zones: res.map((zone) => toZone(zone as Record<string, unknown>)) };
  }
  const body = (res ?? {}) as Record<string, unknown>;
  const zones = Array.isArray(body["zones"])
    ? body["zones"]
    : Array.isArray(body["data"])
      ? body["data"]
      : [];
  const live = (body["live"] ?? {}) as Partial<WarehouseFloor["live"]>;
  const warehouses = Array.isArray(body["warehouses"]) ? body["warehouses"] : [];
  return {
    warehouses: warehouses.map((warehouse) => {
      const row = warehouse as Record<string, unknown>;
      return { id: String(row["id"] ?? ""), name: String(row["name"] ?? ""), code: String(row["code"] ?? "") };
    }),
    live: {
      skus: Number(live.skus ?? 0),
      units: Number(live.units ?? 0),
      reserved: Number(live.reserved ?? 0),
      lowStock: Number(live.lowStock ?? 0),
      outOfStock: Number(live.outOfStock ?? 0),
    },
    zones: zones.map((zone) => toZone(zone as Record<string, unknown>)),
  };
}
