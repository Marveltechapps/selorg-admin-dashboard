import JsBarcode from "jsbarcode";

export type BarcodeSymbology = "upca" | "ean13" | "ean8" | "code128";

/** 3px modules and a 10-module quiet zone. Display this SVG at its own pixel size. */
const RENDER = {
  width: 3,
  height: 96,
  margin: 30,
  displayValue: true,
  font: "monospace",
  fontSize: 18,
  textMargin: 6,
  background: "#ffffff",
  lineColor: "#000000",
  flat: true,
};

function gs1CheckDigit(body: string): number {
  let sum = 0;
  for (let i = 0; i < body.length; i += 1) {
    const fromRight = body.length - i;
    sum += Number(body[i]) * (fromRight % 2 === 1 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

export function isValidUpcA(value: string): boolean {
  return /^\d{12}$/.test(value) && Number(value[11]) === gs1CheckDigit(value.slice(0, 11));
}

function isValidEan13(value: string): boolean {
  return /^\d{13}$/.test(value) && Number(value[12]) === gs1CheckDigit(value.slice(0, 12));
}

function isValidEan8(value: string): boolean {
  return /^\d{8}$/.test(value) && Number(value[7]) === gs1CheckDigit(value.slice(0, 7));
}

/** Pick the symbology that encodes this exact stored value. */
export function barcodeSymbology(value: string): BarcodeSymbology {
  if (isValidUpcA(value)) return "upca";
  if (isValidEan13(value)) return "ean13";
  if (isValidEan8(value)) return "ean8";
  return "code128";
}

function jsFormat(symbology: BarcodeSymbology): string {
  if (symbology === "upca") return "UPC";
  if (symbology === "ean13") return "EAN13";
  if (symbology === "ean8") return "EAN8";
  return "CODE128";
}

/** Scannable SVG for the stored barcode. Returns null when the value cannot be encoded. */
export function barcodeSvg(value: string): string | null {
  const text = value.trim();
  if (!text || typeof document === "undefined") return null;
  try {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    JsBarcode(svg, text, { ...RENDER, format: jsFormat(barcodeSymbology(text)) });
    const markup = svg.outerHTML;
    return markup.includes("<svg") ? markup : null;
  } catch {
    return null;
  }
}
