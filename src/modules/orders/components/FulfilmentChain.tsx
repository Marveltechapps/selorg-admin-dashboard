import { ShoppingCart, ScanBarcode, UserCog, Boxes, Target } from "lucide-react";
import { Link } from "react-router-dom";
import type { Order } from "@/types/order";
import { ORDER_STAGES } from "@/types/order";
import { Card } from "@/components/ui/Card";
import styles from "./FulfilmentChain.module.css";

/** Order → Products scanned → Picker → Rack → Status — the end-to-end trace called out in
 * the requirements doc §33. */
export function FulfilmentChain({ order }: { order: Order }) {
  const scannedCount = order.items.filter((i) => i.picked > 0 && i.missing === 0).length;
  const shortCount = order.items.filter((i) => i.missing > 0).length;
  const racked = order.stage >= 6;

  const chain = [
    { label: "Order", value: order.id, meta: order.date, tone: "green" as const, icon: ShoppingCart, to: undefined },
    {
      label: "Products scanned",
      value: `${scannedCount} / ${order.items.length}`,
      meta: shortCount > 0
        ? `${shortCount} short`
        : scannedCount === 0
          ? "Not scanned yet"
          : scannedCount === order.items.length
            ? "All verified"
            : "Scanning in progress",
      tone: shortCount > 0 ? ("amber" as const) : scannedCount === 0 ? ("grey" as const) : ("green" as const),
      icon: ScanBarcode,
      to: "/scan-history",
    },
    {
      label: "Picker",
      value: order.picker || "Unassigned",
      meta: order.store,
      tone: order.picker ? ("green" as const) : ("grey" as const),
      icon: UserCog,
      to: "/picker-dir",
    },
    {
      label: "Rack",
      value: racked ? "Racked" : "Not yet racked",
      meta: racked ? "Rack scanned" : "Awaiting rack scan",
      tone: racked ? ("green" as const) : ("grey" as const),
      icon: Boxes,
      to: "/racks",
    },
    {
      label: "Status",
      value: ORDER_STAGES[order.stage],
      meta: order.stage >= 7 ? "Ready for rider" : "In progress",
      tone: order.stage >= 7 ? ("green" as const) : ("amber" as const),
      icon: Target,
      to: undefined,
    },
  ];

  return (
    <Card className={styles.card}>
      <div className={styles.title}>Fulfilment chain</div>
      <div className={styles.row}>
        {chain.map((c, i) => {
          const Icon = c.icon;
          const inner = (
            <div className={styles.node} data-tone={c.tone}>
              <div className={styles.nodeHead}>
                <span className={styles.nodeIcon}>
                  <Icon size={12} strokeWidth={1.8} />
                </span>
                <span className={styles.nodeLabel}>{c.label}</span>
              </div>
              <div className={styles.nodeValue}>{c.value}</div>
              <div className={styles.nodeMeta}>{c.meta}</div>
            </div>
          );
          return (
            <div key={c.label} className={styles.item}>
              {c.to ? (
                <Link to={c.to} className={styles.link}>
                  {inner}
                </Link>
              ) : (
                inner
              )}
              {i < chain.length - 1 ? <span className={styles.arrow}>→</span> : null}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
