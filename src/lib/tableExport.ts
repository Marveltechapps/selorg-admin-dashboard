export type TableFormat = "xlsx" | "csv" | "pdf" | "json";

const MIME: Record<TableFormat, string> = {
  xlsx: "application/vnd.ms-excel",
  csv: "text/csv;charset=utf-8",
  pdf: "application/pdf",
  json: "application/json",
};

const EXT: Record<TableFormat, string> = {
  xlsx: "xls",
  csv: "csv",
  pdf: "pdf",
  json: "json",
};

function xml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function sheetName(title: string) {
  const cleaned = title.replace(/[\\/*?:[\]]/g, " ").trim() || "Sheet";
  return cleaned.slice(0, 31);
}

function excelXml(title: string, columns: string[], rows: string[][]) {
  const cells = (values: string[], header = false) =>
    values
      .map((value) => {
        const numeric = !header && /^-?\d+(\.\d+)?$/.test(value);
        const type = numeric ? "Number" : "String";
        const style = header ? ` ss:StyleID="h"` : "";
        return `<Cell${style}><Data ss:Type="${type}">${numeric ? value : xml(value)}</Data></Cell>`;
      })
      .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style></Styles>
<Worksheet ss:Name="${xml(sheetName(title))}"><Table>
<Row>${cells(columns, true)}</Row>
${rows.map((row) => `<Row>${cells(columns.map((_, i) => row[i] ?? ""))}</Row>`).join("\n")}
</Table></Worksheet></Workbook>`;
}

/** OWASP CSV injection: a leading formula character must not stay executable in Excel. Plain numbers, including negatives, stay numeric so Excel can sum them. */
export function neutralizeFormula(value: string) {
  if (/^-?\d+(\.\d+)?$/.test(value)) return value;
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

function csvText(columns: string[], rows: string[][]) {
  const esc = (value: string) => `"${neutralizeFormula(value).replace(/"/g, '""')}"`;
  return `\uFEFF${[columns, ...rows].map((row) => row.map((cell) => esc(cell ?? "")).join(",")).join("\r\n")}`;
}

function jsonText(columns: string[], rows: string[][]) {
  return JSON.stringify(
    rows.map((row) => Object.fromEntries(columns.map((column, i) => [column, row[i] ?? ""]))),
    null,
    2,
  );
}

function pdfEscape(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function ascii(value: string) {
  return value.replace(/[^\x20-\x7E]/g, "?");
}

function clip(value: string, width: number, size: number) {
  const plain = ascii(value);
  const max = Math.max(1, Math.floor(width / (size * 0.48)));
  return plain.length > max ? `${plain.slice(0, Math.max(1, max - 3))}...` : plain;
}

function pdfBytes(title: string, columns: string[], rows: string[][]): Uint8Array {
  const pageW = 842;
  const pageH = 595;
  const margin = 32;
  const size = 8;
  const rowH = 18;
  const usable = pageW - margin * 2;
  const weights = columns.map((column, i) => {
    const longest = Math.max(column.length, ...rows.map((row) => (row[i] ?? "").length), 4);
    return Math.min(36, longest);
  });
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0) || 1;
  const widths = weights.map((weight) => (weight / weightSum) * usable);
  const capacity = Math.max(1, Math.floor((pageH - margin - 48) / rowH));
  const chunks: string[][][] = [];
  if (rows.length === 0) chunks.push([]);
  for (let i = 0; i < rows.length; i += capacity) chunks.push(rows.slice(i, i + capacity));

  const streams = chunks.map((chunk, pageIndex) => {
    const ops: string[] = ["0.12 0.16 0.22 rg", "BT", `/F2 12 Tf`, `1 0 0 1 ${margin} ${pageH - margin - 4} Tm (${pdfEscape(ascii(`${title}  ·  ${pageIndex + 1}/${chunks.length}`))}) Tj`, "ET"];
    let y = pageH - margin - 24;
    const paintRow = (values: string[], bold: boolean, fill: boolean) => {
      if (fill) {
        ops.push("0.94 0.96 0.97 rg", `${margin} ${y - rowH + 5} ${usable} ${rowH} re f`, "0.12 0.16 0.22 rg");
      }
      ops.push("BT");
      let x = margin;
      values.forEach((value, i) => {
        const width = widths[i] ?? 40;
        ops.push(`${bold ? "/F2" : "/F1"} ${size} Tf`, `1 0 0 1 ${x + 3} ${y - 10} Tm (${pdfEscape(clip(value, width - 6, size))}) Tj`);
        x += width;
      });
      ops.push("ET");
      y -= rowH;
    };
    paintRow(columns, true, true);
    chunk.forEach((row, index) => paintRow(columns.map((_, i) => row[i] ?? ""), false, index % 2 === 1));
    return ops.join("\n");
  });

  const objects = new Map<number, string>();
  objects.set(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objects.set(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objects.set(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const kids: string[] = [];
  streams.forEach((stream, i) => {
    const pageId = 5 + i * 2;
    const contentId = pageId + 1;
    kids.push(`${pageId} 0 R`);
    objects.set(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Contents ${contentId} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>`,
    );
    objects.set(contentId, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });
  objects.set(2, `<< /Type /Pages /Count ${streams.length} /Kids [${kids.join(" ")}] >>`);

  const maxId = Math.max(...objects.keys());
  let body = "%PDF-1.4\n";
  const offsets = [0];
  for (let id = 1; id <= maxId; id += 1) {
    offsets[id] = body.length;
    body += `${id} 0 obj\n${objects.get(id) ?? "<< >>"}\nendobj\n`;
  }
  const xref = body.length;
  body += `xref\n0 ${maxId + 1}\n`;
  body += "0000000000 65535 f \n";
  for (let id = 1; id <= maxId; id += 1) body += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  body += `trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(body);
}

export function buildTableFile(format: TableFormat, title: string, columns: string[], rows: string[][]) {
  const payload =
    format === "xlsx"
      ? excelXml(title, columns, rows)
      : format === "csv"
        ? csvText(columns, rows)
        : format === "json"
          ? jsonText(columns, rows)
          : pdfBytes(title, columns, rows);
  return { mime: MIME[format], ext: EXT[format], payload };
}

export function downloadTable(filename: string, format: TableFormat, title: string, columns: string[], rows: string[][]) {
  const file = buildTableFile(format, title, columns, rows);
  // Copy into a fresh ArrayBuffer. TextEncoder bytes are Uint8Array<ArrayBufferLike>, which Blob rejects.
  const bytes = typeof file.payload === "string" ? file.payload : new Uint8Array(file.payload);
  const blob = new Blob([bytes], { type: file.mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.${file.ext}`.replace(/\s+/g, "-").toLowerCase();
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
