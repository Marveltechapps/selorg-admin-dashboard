import type { ReactNode } from "react";
import { useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useUiStore } from "@/store/uiStore";
import { KEY, errorText, fleetApi } from "@/modules/bulkDelivery/api";
import { Select } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

/** Loading / error / empty rows for a listing table; renders `children` once there are rows. */
export function TableRows<T extends { rows: unknown[] }>({
  query,
  cols,
  noun,
  empty,
  children,
}: {
  query: UseQueryResult<T>;
  cols: number;
  noun: string;
  empty: string;
  children: (data: T) => ReactNode;
}) {
  const cell = (content: ReactNode) => (
    <tr>
      <td colSpan={cols}>
        <div className={base.empty}>{content}</div>
      </td>
    </tr>
  );
  if (query.isLoading) return cell(`Loading ${noun}…`);
  if (query.isError)
    return cell(
      <>
        {errorText(query.error, `Couldn't load ${noun}`)}{" "}
        <Button size="sm" variant="ghost" onClick={() => query.refetch()}>
          Retry
        </Button>
      </>,
    );
  if (!query.data?.rows.length) return cell(empty);
  return <>{children(query.data)}</>;
}

export function SearchAndStore({
  q,
  storeId,
  placeholder,
  onChange,
  withStore = true,
  children,
}: {
  q?: string;
  storeId?: string;
  placeholder: string;
  onChange: (patch: { q?: string; storeId?: string }) => void;
  withStore?: boolean;
  children?: ReactNode;
}) {
  const stores = useStoreOptions(withStore);
  return (
    <div className={base.filters}>
      <div className={styles.search}>
        <Input value={q ?? ""} onChange={(e) => onChange({ q: e.target.value })} placeholder={placeholder} aria-label="Search" />
      </div>
      {withStore ? (
        <Select value={storeId ?? ""} onChange={(v) => onChange({ storeId: v })}>
          <option value="">All dark stores</option>
          {(stores.data ?? []).map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.code})
            </option>
          ))}
        </Select>
      ) : null}
      {children}
    </div>
  );
}

export function useStoreOptions(enabled = true) {
  return useQuery({ queryKey: [...KEY, "store-options"], queryFn: () => fleetApi.storeOptions(), staleTime: 300_000, enabled });
}

/** Success toast + refetch of every bulk-delivery screen (they share counts). */
export function useDone() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  return async (message: string) => {
    toast(message, "success");
    await qc.invalidateQueries({ queryKey: KEY });
    await qc.invalidateQueries({ queryKey: ["bulk-orders"] });
  };
}

export function LiveBar({ connected, updatedAt, hint }: { connected: boolean; updatedAt?: number | string; hint: string }) {
  const clock = updatedAt
    ? new Date(updatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "";
  return (
    <div className={styles.liveRow}>
      <span className={styles.livePill} data-live={connected ? "true" : "false"}>
        {connected ? "Live" : "Reconnecting"}
        {clock ? ` · ${clock}` : ""}
      </span>
      <span className={styles.liveHint}>{hint}</span>
    </div>
  );
}

export const noteError = (note: string, min = 5) => (note.trim().length < min ? `Add a note (at least ${min} characters)` : null);

export function TextArea({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <textarea className={base.textarea} value={value} onChange={(e) => onChange(e.target.value)} maxLength={300} placeholder={placeholder} />;
}
