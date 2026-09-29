import { barcodeSvg } from "@/lib/barcodeImage";

export interface PrintableBarcode {
  name: string;
  sku: string;
  barcode: string;
  unit?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Opens a label sheet and the browser print dialog. Returns false if the popup was blocked. */
export function printBarcodeLabels(items: PrintableBarcode[]): boolean {
  const labels = items.filter((item) => item.barcode.trim() && barcodeSvg(item.barcode.trim()));
  if (labels.length === 0) return false;

  const win = window.open("", "_blank", "width=960,height=720");
  if (!win) return false;

  const body = labels
    .map((item) => {
      const code = item.barcode.trim();
      const unit = item.unit && item.unit !== "—" ? ` · ${escapeHtml(item.unit)}` : "";
      return `<article class="label">
        <div class="name">${escapeHtml(item.name || item.sku)}</div>
        <div class="meta">${escapeHtml(item.sku)}${unit}</div>
        <div class="bars">${barcodeSvg(code) ?? ""}</div>
      </article>`;
    })
    .join("");

  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Product barcodes</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111; background: #fff; }
    .sheet { display: flex; flex-wrap: wrap; gap: 4mm; padding: 8mm; }
    .label {
      width: 80mm;
      min-height: 40mm;
      border: 0.2mm solid #ccc;
      border-radius: 1.5mm;
      padding: 2.5mm 3mm 2mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .name { font-size: 11px; font-weight: 700; text-align: center; line-height: 1.25; max-width: 100%; }
    .meta { font-size: 9px; color: #444; margin-top: 1mm; }
    .bars { margin-top: 2mm; background: #fff; }
    .bars svg { width: 68mm; height: auto; display: block; }
    @media print {
      .sheet { padding: 0; }
      .label { border-color: #ddd; }
    }
  </style>
</head>
<body>
  <div class="sheet">${body}</div>
  <script>window.addEventListener("load", function () { window.focus(); window.print(); });</script>
</body>
</html>`);
  win.document.close();
  return true;
}
