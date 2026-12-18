import { afterEach, describe, expect, it, vi } from "vitest";
import { buildTableFile, downloadTable, type TableFormat } from "@/lib/tableExport";

const columns = ["ASN", "Supplier", "Expected qty"];
const rows = [["ASN-6610", "Freshfarm Agro", "480"]];

/** Same page geometry as pdfBytes: a page holds this many body rows before the next page. */
const PDF_PAGE_CAPACITY = Math.max(1, Math.floor((595 - 32 - 48) / 18));

function pdfText(payload: string | Uint8Array) {
  return typeof payload === "string" ? payload : new TextDecoder().decode(payload);
}

function readBlob(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Could not read blob"));
    reader.readAsText(blob);
  });
}

function installDownloadSpies() {
  const blobs: Blob[] = [];
  const anchors: HTMLAnchorElement[] = [];
  const createObjectURL = vi.fn((value: Blob | MediaSource) => {
    blobs.push(value as Blob);
    return "blob:table";
  });
  const revokeObjectURL = vi.fn();
  URL.createObjectURL = createObjectURL;
  URL.revokeObjectURL = revokeObjectURL;
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
  vi.spyOn(document.body, "appendChild").mockImplementation((node) => {
    if (node instanceof HTMLAnchorElement) anchors.push(node);
    return node;
  });
  return { blobs, anchors, revokeObjectURL };
}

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
    expect(pdfText(pdf.payload).startsWith("%PDF-1.4")).toBe(true);
    const json = JSON.parse(String(buildTableFile("json", "Expected stock", columns, rows).payload)) as Array<Record<string, string>>;
    expect(json).toEqual([{ ASN: "ASN-6610", Supplier: "Freshfarm Agro", "Expected qty": "480" }]);
  });

  it("splits PDF rows into pages without dropping the first or last row", () => {
    const many = Array.from({ length: PDF_PAGE_CAPACITY + 1 }, (_, index) => [`ASN-${index + 1}`, "Freshfarm Agro", String(index + 1)]);
    const text = pdfText(buildTableFile("pdf", "Expected stock", columns, many).payload);
    expect(text).toContain("/Count 2");
    expect(text).toContain("1/2");
    expect(text).toContain("2/2");
    expect(text).toContain("(ASN-1)");
    expect(text).toContain(`(ASN-${PDF_PAGE_CAPACITY + 1})`);
  });

  it("keeps a full page on a single PDF page", () => {
    const many = Array.from({ length: PDF_PAGE_CAPACITY }, (_, index) => [`ASN-${index + 1}`, "Freshfarm Agro", String(index + 1)]);
    const text = pdfText(buildTableFile("pdf", "Expected stock", columns, many).payload);
    expect(text).toContain("/Count 1");
    expect(text).toContain("1/1");
    expect(text).not.toContain("1/2");
    expect(text).toContain(`(ASN-${PDF_PAGE_CAPACITY})`);
  });

  it("still writes a one-page PDF when the table has no rows", () => {
    const text = pdfText(buildTableFile("pdf", "Expected stock", columns, []).payload);
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text).toContain("/Count 1");
    expect(text).toContain("ASN");
    expect(text).not.toContain("ASN-6610");
  });
});

describe("downloadTable", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    ["pdf", "application/pdf", "expected-stock.pdf"],
    ["csv", "text/csv;charset=utf-8", "expected-stock.csv"],
  ] satisfies Array<[TableFormat, string, string]>)("downloads a %s blob and revokes the object URL", async (format, mime, filename) => {
    const { blobs, anchors, revokeObjectURL } = installDownloadSpies();
    downloadTable("Expected Stock", format, "Expected stock", columns, rows);

    expect(blobs).toHaveLength(1);
    const blob = blobs[0];
    expect(blob).toBeInstanceOf(Blob);
    expect(blob?.type).toBe(mime);
    expect(anchors[0]?.download).toBe(filename);
    const saved = blob ? await readBlob(blob) : "";
    expect(saved).toContain(format === "pdf" ? "%PDF-1.4" : "ASN-6610");
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:table");
  });

  it("copies PDF bytes into a fresh ArrayBuffer before creating the blob", () => {
    const encoded: Uint8Array[] = [];
    const encode = TextEncoder.prototype.encode;
    vi.spyOn(TextEncoder.prototype, "encode").mockImplementation(function encodePdf(this: TextEncoder, input) {
      const bytes = encode.call(this, input ?? "");
      encoded.push(bytes);
      return bytes;
    });
    const seen: BlobPart[] = [];
    const RealBlob = globalThis.Blob;
    vi.stubGlobal(
      "Blob",
      class RecordingBlob extends RealBlob {
        constructor(parts?: BlobPart[], options?: BlobPropertyBag) {
          seen.push(...(parts ?? []));
          super(parts, options);
        }
      },
    );
    installDownloadSpies();

    downloadTable("Expected Stock", "pdf", "Expected stock", columns, rows);

    const source = encoded.at(-1);
    const part = seen[0];
    expect(ArrayBuffer.isView(source)).toBe(true);
    expect(ArrayBuffer.isView(part)).toBe(true);
    const view = part as Uint8Array;
    const original = source as Uint8Array;
    expect(Object.prototype.toString.call(view.buffer)).toBe("[object ArrayBuffer]");
    expect(view.buffer).not.toBe(original.buffer);
    expect(new TextDecoder().decode(view)).toBe(new TextDecoder().decode(original));
  });
});