import { useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { downloadFile } from "@/lib/apiClient";
import { useUiStore } from "@/store/uiStore";
import type { AnalyticsRange } from "@/services/analytics";
import { brand } from "@/brand";

export type ReportExportKind =
  | "overall"
  | "sales"
  | "operations"
  | "customers"
  | "people"
  | "overview"
  | "financial-summary"
  | "orders-by-hour"
  | "supply-chain"
  | "inventory"
  | "riders"
  | "payments";

const FORMATS = [
  { id: "xlsx", label: "Excel", sub: "Formatted workbook" },
  { id: "csv", label: "CSV", sub: "Raw table" },
  { id: "pdf", label: "PDF", sub: "Summary for review" },
  { id: "json", label: "JSON", sub: "Raw data" },
] as const;

export function ReportExportButton({
  range,
  report,
}: {
  range: AnalyticsRange;
  report: ReportExportKind;
}) {
  const [loading, setLoading] = useState(false);
  const inflight = useRef(false);
  const pushToast = useUiStore((s) => s.pushToast);

  async function onExport(format: (typeof FORMATS)[number]["id"]) {
    if (inflight.current) return;
    inflight.current = true;
    setLoading(true);
    try {
      await downloadFile(
        `/api/v1/admin/analytics/export?format=${format}&range=${range}&report=${report}`,
        `${brand.filePrefix}-${report}-${range}.${format}`,
      );
      pushToast(`${format.toUpperCase()} report downloaded`, "success");
    } catch (err) {
      pushToast((err as Error).message || "Couldn't export this report", "error");
    } finally {
      inflight.current = false;
      setLoading(false);
    }
  }

  return (
    <DropdownMenu
      trigger={
        <Button size="sm" variant="secondary" isLoading={loading} disabled={loading}>
          <Download size={12} /> Export
        </Button>
      }
      items={FORMATS.map((format) => ({
        label: format.label,
        sub: format.sub,
        disabled: loading,
        onSelect: () => onExport(format.id),
      }))}
    />
  );
}
