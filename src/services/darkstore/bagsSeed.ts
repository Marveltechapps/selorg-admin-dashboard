import { DARKSTORE_CONFIGS } from "@/services/workspace/data/darkstores";
import type { Bag } from "@/types/darkstore";
import type { Badge } from "@/types/common";

const CONFIG = DARKSTORE_CONFIGS.bags;

type SourceTab = "Bag queue" | "Awaiting rack" | "Racked" | "Exceptions";

function toBoardTab(source: SourceTab, statusLabel: string): Bag["tab"] | null {
  if (source === "Exceptions") return "Exceptions";
  if (source === "Racked" && /collected/i.test(statusLabel)) return "Rider picked";
  if (source === "Racked") return "Racked";
  return null;
}

/** Reshapes the transcribed bags rows into the Packed & Racked board. */
function buildBags(): Bag[] {
  if (!CONFIG) return [];
  const sources: SourceTab[] = ["Racked", "Exceptions"];
  const byId = new Map<string, Bag>();
  for (const source of sources) {
    const rows = CONFIG.rows[source] ?? [];
    for (const row of rows) {
      const [id, barcode, order, store, picker, scanned, rack, status] = row;
      const badge = status as Badge;
      const tab = toBoardTab(source, badge.label);
      if (!tab) continue;
      const m = /(\d+)\s*\/\s*(\d+)/.exec(scanned as string);
      byId.set(id as string, {
        id: id as string,
        barcode: barcode as string,
        order: order as string,
        store: store as string,
        picker: picker as string,
        pickerId: "—",
        riderId: tab === "Rider picked" ? "RDR-01" : "—",
        riderName: tab === "Rider picked" ? "Assigned rider" : "—",
        scanned: m ? Number(m[1]) : 0,
        total: m ? Number(m[2]) : 1,
        rack: rack as string,
        status: badge,
        tab,
      });
    }
  }
  return Array.from(byId.values());
}

export const SEED_BAGS: Bag[] = buildBags();
