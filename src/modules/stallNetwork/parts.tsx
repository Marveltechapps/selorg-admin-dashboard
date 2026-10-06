import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { FieldLabel, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { stallNetworkApi, type ListFilter } from "@/modules/stallNetwork/api";
import base from "@/modules/stallManager/stall.module.css";
import styles from "./network.module.css";

export const KEY = ["stall-network"] as const;

export function Field({ label, error, hint, full, children }: { label: string; error?: string; hint?: string; full?: boolean; children: ReactNode }) {
  return (
    <div className={`${styles.field} ${full ? styles.full : ""}`}>
      <FieldLabel>{label}</FieldLabel>
      {children}
      {error ? <div className={base.fieldError}>{error}</div> : hint ? <div className={styles.hint}>{hint}</div> : null}
    </div>
  );
}

export function Select({ value, onChange, children, invalid }: { value: string; onChange: (v: string) => void; children: ReactNode; invalid?: boolean }) {
  return (
    <select className={base.select} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined}>
      {children}
    </select>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, counts }: { tabs: [T, string][]; value: T; onChange: (t: T) => void; counts?: Partial<Record<T, number>> }) {
  return (
    <div className={base.toggleRow} role="tablist">
      {tabs.map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={value === id} className={base.toggle} data-on={value === id} onClick={() => onChange(id)}>
          {label}
          {counts?.[id] !== undefined ? ` · ${counts[id]}` : ""}
        </button>
      ))}
    </div>
  );
}

export function Pager({ page, limit, total, onPage }: { page: number; limit: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (total <= limit) return null;
  return (
    <div className={styles.toolbar}>
      <span className={base.muted}>
        {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
      </span>
      <div className={base.rowActions}>
        <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <span className={base.muted}>
          Page {page} of {pages}
        </span>
        <Button size="sm" variant="ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}

export function useAreaOptions(enabled = true) {
  return useQuery({ queryKey: [...KEY, "areas", "options"], queryFn: () => stallNetworkApi.areas(), enabled, select: (d) => d.rows });
}

export function Filters({
  filter,
  onChange,
  statuses,
  withArea,
  placeholder,
}: {
  filter: ListFilter;
  onChange: (f: ListFilter) => void;
  statuses: Record<string, { label: string }>;
  withArea?: boolean;
  placeholder: string;
}) {
  const areas = useAreaOptions(!!withArea);
  return (
    <div className={base.filters}>
      <div className={styles.search}>
        <Input value={filter.q ?? ""} onChange={(e) => onChange({ ...filter, q: e.target.value })} placeholder={placeholder} aria-label="Search" />
      </div>
      {withArea ? (
        <Select value={filter.areaId ?? ""} onChange={(areaId) => onChange({ ...filter, areaId })}>
          <option value="">All areas</option>
          {(areas.data ?? []).map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({a.code})
            </option>
          ))}
        </Select>
      ) : null}
      <Select value={filter.status ?? ""} onChange={(status) => onChange({ ...filter, status })}>
        <option value="">All statuses</option>
        {Object.entries(statuses).map(([k, v]) => (
          <option key={k} value={k}>
            {v.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
