import { ORDER_STAGES } from "@/types/order";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useUiStore } from "@/store/uiStore";
import styles from "./OrderStageStepper.module.css";

export function OrderStageStepper({
  orderId,
  customer,
  store,
  date,
  stage,
  onAdvance,
  isAdvancing,
}: {
  orderId: string;
  customer: string;
  store: string;
  date: string;
  stage: number;
  onAdvance: () => void;
  isAdvancing?: boolean;
}) {
  const isComplete = stage >= ORDER_STAGES.length - 1;
  const pushToast = useUiStore((s) => s.pushToast);

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <div>
          <div className={styles.title}>{orderId}</div>
          <div className={styles.sub}>
            {customer} · {store} · {date}
          </div>
        </div>
        <div className={styles.actions}>
          <span className={styles.stageBadge}>{ORDER_STAGES[stage]}</span>
          <Button variant="primary" size="sm" onClick={onAdvance} isLoading={isAdvancing} disabled={isComplete}>
            {isComplete ? "Order complete" : `Mark ${ORDER_STAGES[stage + 1]}`}
          </Button>
          <Button size="sm" onClick={() => pushToast(`Opening full record for ${orderId}`, "info")}>
            Full record
          </Button>
        </div>
      </div>
      <div className={styles.stepRow}>
        {ORDER_STAGES.map((name, i) => {
          const done = i < stage;
          const current = i === stage;
          return (
            <div key={name} className={styles.step}>
              <div className={styles.line}>
                <span className={styles.lineSeg} data-filled={i > 0 && i <= stage} />
                <span className={styles.dot} data-done={done} data-current={current}>
                  {i + 1}
                </span>
                <span className={styles.lineSeg} data-filled={i < stage} />
              </div>
              <div className={styles.stepName} data-current={current}>
                {name}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
