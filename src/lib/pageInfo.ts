export interface PageInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
}

export function pageInfoFromBody(body: unknown, fallbackLimit = 20): PageInfo {
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const nested = (record.pagination ?? record.meta ?? {}) as Record<string, unknown>;
  const page = Math.max(1, Number(nested.page) || 1);
  const limit = Math.max(1, Number(nested.limit) || fallbackLimit);
  const total = Number(nested.total ?? record.total);
  const safeTotal = Number.isFinite(total) ? total : 0;
  const declared = Number(nested.totalPages ?? nested.pages);
  const totalPages = Number.isFinite(declared) && declared > 0 ? declared : Math.max(1, Math.ceil(safeTotal / limit));
  const hasNext =
    typeof nested.hasNextPage === "boolean" ? nested.hasNextPage : page < totalPages;
  return { total: safeTotal, page, limit, totalPages, hasNextPage: hasNext };
}

/** Keep fetching while the server says another page exists. Hard stop avoids a runaway loop. */
export function shouldFetchNextPage(page: number, batchLength: number, info: PageInfo, maxPages = 500): boolean {
  if (batchLength === 0) return false;
  if (page >= maxPages) return false;
  return info.hasNextPage && page < info.totalPages;
}
