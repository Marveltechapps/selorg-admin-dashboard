import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatRecordedAt, stallAdminApi } from "@/modules/stallManager/api";
import { usePermission } from "@/hooks/usePermission";
import styles from "@/modules/stallManager/stall.module.css";

export function StallRecordsPage() {
  const queryClient = useQueryClient();
  const canDelete = usePermission().can("stall-records", "delete");
  const [darkStoreId, setDarkStoreId] = useState("");
  const [stallId, setStallId] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const stores = useQuery({ queryKey: ["stall-dark-stores"], queryFn: stallAdminApi.darkStores });
  const stalls = useQuery({ queryKey: ["container-stalls"], queryFn: stallAdminApi.stalls });
  const records = useQuery({
    queryKey: ["stall-records", darkStoreId, stallId],
    queryFn: () => stallAdminApi.records({ darkStoreId, stallId }),
  });

  const remove = useMutation({
    mutationFn: stallAdminApi.deleteRecord,
    onSuccess: async () => {
      setPendingDelete(null);
      await queryClient.invalidateQueries({ queryKey: ["stall-records"] });
    },
  });

  const visibleStalls = (stalls.data ?? []).filter((stall) => !darkStoreId || stall.darkStoreId === darkStoreId);
  const summary = records.data?.summary;

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div>
          <div className={styles.title}>Stall records</div>
          <div className={styles.sub}>
            Every customer a stall manager has logged, across container stalls and dark store areas.
          </div>
        </div>
      </div>

      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{summary ? summary.total : "—"}</div>
          <div className={styles.kpiLabel}>Customers recorded</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{summary ? summary.appDownloaded : "—"}</div>
          <div className={styles.kpiLabel}>Downloaded the app</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{summary ? summary.orderPlaced : "—"}</div>
          <div className={styles.kpiLabel}>Placed an order</div>
        </div>
        <div className={styles.kpi}>
          <div className={styles.kpiValue}>{summary ? summary.total - summary.orderPlaced : "—"}</div>
          <div className={styles.kpiLabel}>No order yet</div>
        </div>
      </div>

      <div className={styles.filters}>
        <select
          className={styles.select}
          aria-label="Dark store area"
          value={darkStoreId}
          onChange={(event) => {
            setDarkStoreId(event.target.value);
            setStallId("");
          }}
        >
          <option value="">All dark store areas</option>
          {(stores.data ?? []).map((store) => (
            <option key={store.id} value={store.id}>
              {store.areaName}
            </option>
          ))}
        </select>
        <select className={styles.select} aria-label="Container stall" value={stallId} onChange={(event) => setStallId(event.target.value)}>
          <option value="">All stalls</option>
          {visibleStalls.map((stall) => (
            <option key={stall.id} value={stall.id}>
              {stall.name} · {stall.code}
            </option>
          ))}
        </select>
      </div>

      {(records.data?.byStall.length ?? 0) > 0 ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Stall</th>
                <th>Dark store area</th>
                <th>Customers</th>
                <th>App downloaded</th>
                <th>Order placed</th>
              </tr>
            </thead>
            <tbody>
              {records.data?.byStall.map((row) => (
                <tr key={row.stallId}>
                  <td>
                    {row.stallName}
                    <div className={styles.muted}>{row.stallCode}</div>
                  </td>
                  <td>{row.areaName}</td>
                  <td>{row.total}</td>
                  <td>{row.appDownloaded}</td>
                  <td>{row.orderPlaced}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Locality</th>
              <th>App</th>
              <th>Order</th>
              <th>Stall</th>
              <th>Area</th>
              <th>Recorded by</th>
              <th>When</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {records.isLoading ? (
              <tr>
                <td colSpan={9}>
                  <div className={styles.empty}>Loading records…</div>
                </td>
              </tr>
            ) : (records.data?.records.length ?? 0) === 0 ? (
              <tr>
                <td colSpan={9}>
                  <div className={styles.empty}>No customer records for this filter. Stall managers add them from My Records.</div>
                </td>
              </tr>
            ) : (
              records.data?.records.map((record) => (
                <tr key={record.id}>
                  <td>
                    {record.customerName}
                    <div className={styles.muted}>{record.phone}</div>
                  </td>
                  <td>{record.locality}</td>
                  <td>
                    <Badge label={record.appDownloaded ? "Downloaded" : "Not yet"} tone={record.appDownloaded ? "green" : "amber"} />
                  </td>
                  <td>
                    <Badge label={record.orderPlaced ? "Ordered" : "No order"} tone={record.orderPlaced ? "green" : "grey"} />
                  </td>
                  <td>
                    {record.stallName}
                    <div className={styles.muted}>{record.stallCode}</div>
                  </td>
                  <td>{record.areaName}</td>
                  <td>
                    {record.managerName}
                    <div className={styles.muted}>{record.managerEmail}</div>
                  </td>
                  <td>{formatRecordedAt(record.recordedAt)}</td>
                  <td>
                    {canDelete ? (
                      <Button size="sm" variant="ghost" onClick={() => setPendingDelete(record.id)}>
                        Delete
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this customer record?"
        description="The stall manager will no longer see it."
        confirmLabel="Delete"
        tone="danger"
        isLoading={remove.isPending}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete);
        }}
      />
    </div>
  );
}
