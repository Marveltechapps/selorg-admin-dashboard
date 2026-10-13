import { brand } from "@/brands";
import { getToken } from "@/lib/apiClient";

const API_BASE = import.meta.env["VITE_API_BASE_URL"] || import.meta.env["VITE_API_URL"] || "http://localhost:3333";

export type SheetKey =
  | "sku-master"
  | "categories"
  | "category-display-image"
  | "banner-details"
  | "home-page-content"
  | "subcategories";

export interface SkippedRow {
  row: number;
  ref: string;
  reason: string;
}

export interface ErrorRow {
  row: number;
  ref: string;
  error: string;
}

export interface SheetResult {
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  skippedRows: SkippedRow[];
  errors: ErrorRow[];
}

export interface PrepareResult {
  jobId: string;
  sheetsFound: string[];
  sheetRowCounts: Record<string, number>;
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Step 1: Upload file once — returns jobId + detected sheets */
export async function prepareUpload(file: File): Promise<PrepareResult> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/api/v1/admin/mastersheet/prepare`, {
    method: "POST",
    headers: authHeaders(),
    credentials: "include",
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message ?? "Upload failed");
  return (data as { data: PrepareResult }).data;
}

/** Step 2: Process one sheet from the already-uploaded job */
export async function processSheet(jobId: string, sheet: SheetKey): Promise<SheetResult> {
  const res = await fetch(
    `${API_BASE}/api/v1/admin/mastersheet/process/${sheet}?jobId=${encodeURIComponent(jobId)}`,
    {
      method: "POST",
      headers: { ...authHeaders() },
      credentials: "include",
    },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message ?? `Failed to process sheet: ${sheet}`);
  const payload = (data as { data: SheetResult }).data;
  return {
    totalRows: payload.totalRows ?? 0,
    created: payload.created ?? 0,
    updated: payload.updated ?? 0,
    skipped: payload.skipped ?? 0,
    skippedRows: payload.skippedRows ?? [],
    errors: payload.errors ?? [],
  };
}

/* ── History ─────────────────────────────────────────────────────────── */

export interface HistorySheetSummary {
  sheetKey: SheetKey;
  label: string;
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  errorCount: number;
}

export interface UploadHistoryRecord {
  _id: string;
  uploadedAt: string;
  uploadedByName: string;
  uploadedByEmail: string;
  fileName: string;
  sheetsProcessed: number;
  totalCreated: number;
  totalUpdated: number;
  totalSkipped: number;
  totalErrors: number;
  status?: "importing" | "active" | "failed" | "superseded";
  failureReason?: string;
  failedRowCount?: number;
  sheets: HistorySheetSummary[];
}

export interface FinalizeResult {
  versionId: string;
  historyId?: string;
  activated: boolean;
  status: "active" | "failed";
  totals?: { created: number; updated: number; skipped: number; errors: number };
  failedRowCount?: number;
  failedSheets?: string[];
  message: string;
}

/** Step 3: activate the import; the server builds the summary from its own sheet results. */
export async function finalizeImport(jobId: string, fileName: string): Promise<FinalizeResult> {
  const res = await fetch(`${API_BASE}/api/v1/admin/mastersheet/finalize`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    credentials: "include",
    body: JSON.stringify({ jobId, fileName }),
  });
  const data = (await res.json().catch(() => ({}))) as { data?: FinalizeResult; message?: string };
  if (res.status === 422 && data.data) return data.data;
  if (!res.ok || !data.data) throw new Error(data.message ?? "Couldn't finish the import");
  return data.data;
}

/** Downloads the failed and skipped rows (with reasons) for an upload as CSV. */
export async function downloadFailedRows(historyId: string, fileName: string): Promise<void> {
  const res = await fetch(
    `${API_BASE}/api/v1/admin/mastersheet/history/${encodeURIComponent(historyId)}/failed-rows`,
    { headers: { ...authHeaders() }, credentials: "include", cache: "no-store" },
  );
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(data.message ?? `Server returned ${res.status}`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileName.replace(/\.[^.]+$/, "") || "mastersheet"}_failed_rows.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function fetchUploadHistory(limit = 20): Promise<UploadHistoryRecord[]> {
  const res = await fetch(
    `${API_BASE}/api/v1/admin/mastersheet/history?limit=${limit}`,
    { headers: { ...authHeaders() }, credentials: "include", cache: "no-store" },
  );
  const data = await res.json().catch(() => ({ data: [] }));
  return (data as { data: UploadHistoryRecord[] }).data ?? [];
}

export async function downloadMastersheetTemplate(): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/admin/mastersheet/template`, {
    headers: { ...authHeaders() },
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Server returned ${res.status}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${brand.key}_mastersheet_template.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
