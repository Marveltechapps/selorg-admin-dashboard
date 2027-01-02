import { useMemo, useState } from "react";
import { useBags, useHandOverToRider } from "@/modules/darkstore/hooks/useBags";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useRacks } from "@/modules/darkstore/hooks/useRacks";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { BarcodeLabel } from "@/components/barcode/BarcodeLabel";
import type { Bag, DsRack, RackPlacement } from "@/types/darkstore";
import type { KpiStat } from "@/types/common";
import styles from "./BagsPage.module.css";

/** HSD rack id. Rack-A2-Slot1, RA2-S1, and RACK-DS-01-A2 all become Rack-A2-Slot1. */
function hsdRackCode(raw: string, slot = 1): string {
  const text = raw.trim();
  if (!text || text === "—") return "";
  const fromCode = text.match(/^Rack-([A-Z0-9]+)-Slot(\d+)$/i);
  if (fromCode) return `Rack-${fromCode[1]!.toUpperCase()}-Slot${parseInt(fromCode[2]!, 10)}`;
  const display = text.match(/^R([A-Z0-9]+)\s*-\s*S(\d+)$/i);
  if (display) return `Rack-${display[1]!.toUpperCase()}-Slot${parseInt(display[2]!, 10)}`;
  const staging = text.match(/^RACK-.+-([A-Z0-9]+)$/i);
  const identifier = staging?.[1] ?? (text.match(/^[A-Z0-9]+$/i) ? text : "");
  if (!identifier) return text;
  const slotNo = slot > 0 ? slot : 1;
  return `Rack-${identifier.toUpperCase()}-Slot${slotNo}`;
}

const TABS = ["Racked", "Free racks", "Exceptions"] as const;
type BoardTab = (typeof TABS)[number];

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dash(value: string | undefined): string {
  const text = (value ?? "").trim();
  return text && text !== "—" ? text : "—";
}

function storeBarcode(rack: DsRack): string {
  const store = (rack.darkStoreCode || "STORE").trim().toUpperCase();
  const id = (rack.rackIdentifier || "RACK").trim().toUpperCase();
  const expected = `RACK-${store}-${id}`;
  const printed = (rack.barcode || "").trim().toUpperCase();
  if (printed.startsWith(`RACK-${store}-`)) return printed;
  return expected;
}

function rackIsOccupied(rack: DsRack): boolean {
  return rack.occupied > 0 || (rack.placements?.length ?? 0) > 0;
}

function rackedBag(rack: DsRack, placement: RackPlacement | null, code: string): Bag {
  return {
    id: rack.id,
    barcode: code,
    order: placement?.orderId || "—",
    store: rack.darkStoreCode ? `${rack.store} · ${rack.darkStoreCode}` : rack.store,
    picker: placement?.picker || "—",
    pickerId: placement?.pickerId || "—",
    riderId: "—",
    riderName: "—",
    scanned: 0,
    total: 0,
    rack: code,
    status: { label: "Awaiting rider", tone: "blue" },
    tab: "Racked",
  };
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      <span className={styles.fieldValue}>{dash(value)}</span>
    </div>
  );
}

function computeKpis(freeRacks: number, awaitingRider: number, exceptions: number): KpiStat[] {
  return [
    { label: "Awaiting rider", value: String(awaitingRider), color: "var(--blue-tx)" },
    { label: "Free racks", value: String(freeRacks) },
    { label: "Exceptions", value: String(exceptions), color: exceptions ? "var(--red-tx)" : undefined },
  ];
}

function EmptyRackCard({ rack }: { rack: DsRack }) {
  const barcode = storeBarcode(rack);
  return (
    <Card className={styles.bagCard}>
      <div className={styles.cardTop}>
        <span className={styles.bagId}>{barcode}</span>
        <Badge label="Free" tone="grey" />
      </div>
      <div className={styles.cardMeta}>{rack.store} · {rack.darkStoreCode}</div>
      <div className={styles.barcode}>
        <BarcodeLabel value={barcode} />
      </div>
      <div className={styles.fieldList}>
        <Field label="Barcode" value={barcode} />
        <Field label="Dark store" value={rack.darkStoreCode || rack.store} />
        <Field label="Zone" value={rack.zone} />
        <Field label="Open slots" value={String(rack.available)} />
      </div>
    </Card>
  );
}

function RackedCard({ bag, barcode, onHandOver }: { bag: Bag; barcode: string; onHandOver?: (bag: Bag) => void }) {
  return (
    <Card className={styles.bagCard}>
      <div className={styles.cardTop}>
        <span className={styles.bagId}>{barcode || hsdRackCode(bag.rack)}</span>
        <Badge label="Awaiting rider" tone="blue" />
      </div>
      <div className={styles.cardMeta}>{bag.store !== "—" ? bag.store : "Occupied rack"}</div>
      {barcode ? (
        <div className={styles.barcode}>
          <BarcodeLabel value={barcode} />
        </div>
      ) : null}
      <div className={styles.fieldList}>
        <Field label="Rack ID" value={barcode || hsdRackCode(bag.rack)} />
        <Field label="Barcode" value={barcode} />
        <Field label="Order ID" value={bag.order} />
        <Field label="Picker" value={bag.picker} />
        <Field label="Picker ID" value={bag.pickerId} />
      </div>
      {onHandOver && bag.order !== "—" ? (
        <div className={styles.cardActions}>
          <Button size="sm" variant="primary" onClick={() => onHandOver(bag)}>
            Hand over to rider
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

export function BagsPage() {
  const [date, setDate] = useState(todayIso());
  const [storeId, setStoreId] = useState("");
  const [tab, setTab] = useState<BoardTab>("Racked");
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [handing, setHanding] = useState<Bag | null>(null);
  const handOver = useHandOverToRider();
  const onHandOver = can("bags", "edit") ? setHanding : undefined;

  const confirmHandOver = async () => {
    if (!handing) return;
    try {
      await handOver.mutateAsync(handing.order);
      pushToast(`${handing.order} handed over to the rider; ${handing.rack} is free again.`, "success");
      setHanding(null);
    } catch (error) {
      pushToast(error instanceof Error && error.message ? error.message : "Could not hand over this order", "error");
    }
  };

  const { data: darkStores = [] } = useStoreRecords();
  const selectedStore = darkStores.find((store) => store._id === storeId);
  const { data: bags, isLoading: bagsLoading, isError: bagsError, refetch: refetchBags } = useBags(date);
  const { data: racks, isLoading: racksLoading, isError: racksError, refetch: refetchRacks } = useRacks(
    storeId ? { darkStoreId: storeId } : undefined,
  );

  const allBags = bags ?? [];
  const allRacks = racks ?? [];

  const emptyRacks = useMemo(
    () => allRacks.filter((rack) => rack.statusRaw !== "inactive" && !rackIsOccupied(rack)),
    [allRacks],
  );

  const occupiedRacks = useMemo(
    () => allRacks.filter((rack) => rack.statusRaw !== "inactive" && rackIsOccupied(rack)),
    [allRacks],
  );

  const racked = useMemo(() => {
    const cards: Array<{ key: string; bag: Bag; barcode: string }> = [];
    for (const rack of occupiedRacks) {
      const barcode = storeBarcode(rack);
      const placements = rack.placements ?? [];
      if (placements.length === 0) {
        cards.push({ key: rack.id, barcode, bag: rackedBag(rack, null, barcode) });
        continue;
      }
      for (const placement of placements) {
        cards.push({
          key: `${rack.id}-${placement.orderId}-${placement.slotNumber}`,
          barcode,
          bag: rackedBag(rack, placement, barcode),
        });
      }
    }
    return cards;
  }, [occupiedRacks]);

  const filteredBags = useMemo(
    () => (selectedStore ? allBags.filter((bag) => bag.store === selectedStore.name) : allBags),
    [allBags, selectedStore],
  );

  if (bagsLoading || racksLoading) return <CardSkeleton />;
  if (bagsError || !bags) return <ErrorState message="Couldn't load packed orders." onRetry={() => refetchBags()} />;

  const exceptions = filteredBags.filter((bag) => bag.tab === "Exceptions");
  const counts: Record<BoardTab, number> = {
    Racked: racked.length,
    "Free racks": emptyRacks.length,
    Exceptions: exceptions.length,
  };

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={computeKpis(emptyRacks.length, racked.length, exceptions.length)} moduleId="bags" />

      <div className={styles.filterBar}>
        <select className={styles.filterSelect} value={storeId} onChange={(e) => setStoreId(e.target.value)}>
          <option value="">All dark stores</option>
          {darkStores.map((store) => (
            <option key={store._id} value={store._id}>
              {store.name} ({store.code})
            </option>
          ))}
        </select>
        <input
          type="date"
          className={styles.dateInput}
          value={date}
          max={todayIso()}
          onChange={(e) => setDate(e.target.value)}
        />
        {(storeId || date !== todayIso()) && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={() => {
              setDate(todayIso());
              setStoreId("");
            }}
          >
            Clear
          </button>
        )}
      </div>

      <div className={styles.tabs}>
        {TABS.map((name) => (
          <button key={name} type="button" className={styles.tabChip} data-active={name === tab} onClick={() => setTab(name)}>
            {name}
            <span className={styles.tabCount}>{counts[name]}</span>
          </button>
        ))}
      </div>

      {tab === "Free racks" ? (
        racksError ? (
          <ErrorState message="Couldn't load racks." onRetry={() => refetchRacks()} />
        ) : emptyRacks.length === 0 ? (
          <EmptyState title="No free racks" description="Every active rack at this dark store currently has an order on it." />
        ) : (
          <div className={styles.cardGrid}>
            {emptyRacks.map((rack) => (
              <EmptyRackCard key={rack.id} rack={rack} />
            ))}
          </div>
        )
      ) : null}

      {tab === "Racked" ? (
        racksError ? (
          <ErrorState message="Couldn't load racks." onRetry={() => refetchRacks()} />
        ) : racked.length === 0 ? (
          <EmptyState title="No orders awaiting a rider" description="Orders appear here after a picker scans them onto a rack, and leave when the rider collects them." />
        ) : (
          <div className={styles.cardGrid}>
            {racked.map((card) => (
              <RackedCard key={card.key} bag={card.bag} barcode={card.barcode} onHandOver={onHandOver} />
            ))}
          </div>
        )
      ) : null}

      {tab === "Exceptions" ? (
        exceptions.length === 0 ? (
          <EmptyState title="No exceptions" description="No scan or rack exceptions right now." />
        ) : (
          <div className={styles.alertList}>
            {exceptions.map((bag) => (
              <Card key={bag.id || bag.order} className={styles.alertRow}>
                <div className={styles.alertMain}>
                  <span className={styles.bagId}>{dash(bag.order)}</span>
                  <span className={styles.cardMeta}>
                    {hsdRackCode(bag.rack) || "—"} · {dash(bag.picker)}
                  </span>
                </div>
                <div className={styles.alertEnd}>
                  <span className={styles.cardMeta}>
                    {bag.scanned} / {bag.total} scanned
                  </span>
                  <Badge label={bag.status.label} tone={bag.status.tone} />
                </div>
              </Card>
            ))}
          </div>
        )
      ) : null}

      <ConfirmDialog
        open={Boolean(handing)}
        onOpenChange={(open) => !open && setHanding(null)}
        title="Hand over to rider"
        description={
          handing
            ? `Give ${handing.order} from ${handing.rack} to its assigned rider. The order goes out for delivery, the customer is notified and the rack slot is freed.`
            : undefined
        }
        confirmLabel="Hand over"
        isLoading={handOver.isPending}
        onConfirm={confirmHandOver}
      />
    </div>
  );
}
