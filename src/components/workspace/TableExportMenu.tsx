import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { downloadTable, type TableFormat } from "@/lib/tableExport";
import { useUiStore } from "@/store/uiStore";

const FORMATS: Array<{ id: TableFormat; label: string; sub: string }> = [
  { id: "xlsx", label: "Excel", sub: "Spreadsheet" },
  { id: "pdf", label: "PDF", sub: "Printable table" },
  { id: "csv", label: "CSV", sub: "Opens in any spreadsheet" },
  { id: "json", label: "JSON", sub: "Raw rows" },
];

export function TableExportMenu({
  filename,
  title,
  columns,
  rows,
}: {
  filename: string;
  title: string;
  columns: string[];
  rows: string[][];
}) {
  const pushToast = useUiStore((s) => s.pushToast);

  function onExport(format: TableFormat, label: string) {
    downloadTable(filename, format, title, columns, rows);
    const count = rows.length;
    pushToast(`Downloaded ${title} as ${label} (${count} row${count === 1 ? "" : "s"})`, "success");
  }

  return (
    <DropdownMenu
      trigger={
        <Button size="sm" variant="secondary">
          <Download size={13} /> Export
        </Button>
      }
      items={FORMATS.map((format) => ({
        label: format.label,
        sub: format.sub,
        onSelect: () => onExport(format.id, format.label),
      }))}
    />
  );
}
