import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";

/** Live status for a report built from several queries; shows when the newest of them refreshed. */
export function ReportLiveBar({ updatedAt, hint }: { updatedAt: number[]; hint?: string }) {
  const connected = useOpsConnection();
  const latest = Math.max(0, ...updatedAt);
  return (
    <LiveBar
      connected={connected}
      updatedAt={latest || undefined}
      hint={hint ?? "Figures recalculate as orders, refunds and shifts change"}
    />
  );
}
