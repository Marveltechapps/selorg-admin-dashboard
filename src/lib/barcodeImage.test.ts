import { beforeAll, describe, expect, it } from "vitest";
import { barcodeSvg, barcodeSymbology, isValidUpcA } from "./barcodeImage";

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = (() => ({
    measureText: (text: string) => ({ width: text.length * 8 }),
    font: "",
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

describe("barcode image", () => {
  it("renders the stored UPC-A without changing the digits", () => {
    const code = "036000291452";
    expect(isValidUpcA(code)).toBe(true);
    expect(barcodeSymbology(code)).toBe("upca");
    const svg = barcodeSvg(code);
    expect(svg?.includes("<svg")).toBe(true);
    expect(svg).toContain("<rect");
    expect(svg).toContain(code);
    const box = svg?.match(/viewBox="0 0 ([0-9.]+) ([0-9.]+)"/);
    expect(Number(box?.[1])).toBeGreaterThanOrEqual(300);
  });

  it("renders a non-UPC stored value as Code 128 of that exact text", () => {
    expect(barcodeSymbology("SEL-2214")).toBe("code128");
    const svg = barcodeSvg("SEL-2214");
    expect(svg?.includes("<svg")).toBe(true);
    expect(svg).toContain("<rect");
    expect(svg).toContain("SEL-2214");
  });

  it("renders rack barcodes as Code 128", () => {
    for (const code of ["RACK-DS01-A1", "Rack-A1-Slot3", "RA1 - S1"]) {
      expect(barcodeSymbology(code)).toBe("code128");
      const svg = barcodeSvg(code);
      expect(svg?.includes("<svg")).toBe(true);
      expect(svg).toContain(code);
    }
  });

  it("returns null for a blank value", () => {
    expect(barcodeSvg("   ")).toBeNull();
  });
});
