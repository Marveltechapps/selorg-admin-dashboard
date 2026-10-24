import { describe, expect, it } from "vitest";
import { buildTableFile } from "@/lib/tableExport";

const columns = ["ASN", "Supplier", "Expected qty"];
const rows = [["ASN-6610", "Freshfarm Agro", "480"]];

describe("buildTableFile", () => {
  it("writes a CSV with the visible columns", () => {
    const file = buildTableFile("csv", "Expected stock", columns, rows);
    expect(file.ext).toBe("csv");
    expect(String(file.payload)).toContain("ASN-6610");
    expect(String(file.payload)).toContain("Freshfarm Agro");
  });

  it("writes an Excel workbook Excel can open", () => {
    const file = buildTableFile("xlsx", "Expected stock — Today", columns, rows);
    const xml = String(file.payload);
    expect(file.ext).toBe("xls");
    expect(xml).toContain('ss:Type="Number">480');
    expect(xml).toContain("Freshfarm Agro");
    expect(xml).toContain("Expected stock");
  });

  it("neutralises formula cells so Excel does not execute them", () => {
    const file = buildTableFile("csv", "People", ["Name"], [['=HYPERLINK("http://evil","Click")'], ["+cmd"], ["-cmd"], ["@sum"]]);
    const csv = String(file.payload);
    expect(csv).toContain(`"'=HYPERLINK`);
    expect(csv).toContain(`"'+cmd"`);
    expect(csv).toContain(`"'-cmd"`);
    expect(csv).toContain(`"'@sum"`);
  });

  it("leaves plain negative numbers summable", () => {
    const file = buildTableFile("csv", "Adjustments", ["Amount"], [["-120"], ["-1.5"], ["120"]]);
    const csv = String(file.payload);
    expect(csv).toContain(`"-120"`);
    expect(csv).not.toContain(`"'-120"`);
    expect(csv).toContain(`"-1.5"`);
    expect(csv).toContain(`"120"`);
  });

  it("writes a PDF and a JSON file", () => {
    const pdf = buildTableFile("pdf", "Expected stock — Today", columns, rows);
    expect(pdf.ext).toBe("pdf");
    expect(new TextDecoder().decode(pdf.payload as Uint8Array).startsWith("%PDF-1.4")).toBe(true);
    const json = JSON.parse(String(buildTableFile("json", "Expected stock", columns, rows).payload)) as Array<Record<string, string>>;
    expect(json).toEqual([{ ASN: "ASN-6610", Supplier: "Freshfarm Agro", "Expected qty": "480" }]);
  });
});