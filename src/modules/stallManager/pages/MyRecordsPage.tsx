import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatRecordedAt, stallSelfApi, type RecordInput } from "@/modules/stallManager/api";
import styles from "@/modules/stallManager/stall.module.css";

const EMPTY: RecordInput = {
  customerName: "",
  phone: "",
  locality: "",
  appDownloaded: false,
  orderPlaced: false,
  notes: "",
};

export function MyRecordsPage() {
  const queryClient = useQueryClient();
  const records = useQuery({ queryKey: ["my-stall-records"], queryFn: stallSelfApi.records });
  const [form, setForm] = useState<RecordInput>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["my-stall-records"] }),
      queryClient.invalidateQueries({ queryKey: ["stall-me"] }),
    ]);
  };

  const save = useMutation({
    mutationFn: (body: RecordInput) =>
      editingId ? stallSelfApi.updateRecord(editingId, body) : stallSelfApi.createRecord(body),
    onSuccess: async () => {
      setForm(EMPTY);
      setEditingId(null);
      setError(null);
      await refresh();
    },
    onError: (err: Error) => setError(err.message),
  });

  const remove = useMutation({
    mutationFn: stallSelfApi.deleteRecord,
    onSuccess: async () => {
      setPendingDelete(null);
      await refresh();
    },
  });

  function setFlag(key: "appDownloaded" | "orderPlaced", value: boolean) {
    setForm((current) => {
      if (key === "orderPlaced" && value) return { ...current, orderPlaced: true, appDownloaded: true };
      if (key === "appDownloaded" && !value) return { ...current, appDownloaded: false, orderPlaced: false };
      return { ...current, [key]: value };
    });
  }

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div>
          <div className={styles.title}>My records</div>
          <div className={styles.sub}>
            Log the customer, whether they downloaded the Selorg app, and whether they placed an order.
          </div>
        </div>
      </div>

      <form
        className={styles.card}
        onSubmit={(event) => {
          event.preventDefault();
          setError(null);
          save.mutate({ ...form, notes: form.notes?.trim() || undefined });
        }}
      >
        <div className={styles.cardTitle}>{editingId ? "Update record" : "Add customer record"}</div>
        <div className={styles.grid}>
          <div>
            <FieldLabel>Customer name</FieldLabel>
            <Input
              value={form.customerName}
              onChange={(event) => setForm((s) => ({ ...s, customerName: event.target.value }))}
              required
            />
          </div>
          <div>
            <FieldLabel>Mobile</FieldLabel>
            <Input
              value={form.phone}
              onChange={(event) => setForm((s) => ({ ...s, phone: event.target.value.replace(/\D/g, "").slice(0, 10) }))}
              inputMode="numeric"
              placeholder="10-digit mobile"
              required
            />
          </div>
          <div>
            <FieldLabel>Locality</FieldLabel>
            <Input
              value={form.locality}
              onChange={(event) => setForm((s) => ({ ...s, locality: event.target.value }))}
              placeholder="Where the customer is from"
              required
            />
          </div>
          <div>
            <FieldLabel>Note</FieldLabel>
            <Input
              value={form.notes ?? ""}
              onChange={(event) => setForm((s) => ({ ...s, notes: event.target.value }))}
              placeholder="Optional"
            />
          </div>
        </div>
        <div className={styles.fields} style={{ marginTop: 12 }}>
          <div>
            <FieldLabel>Downloaded the app</FieldLabel>
            <div className={styles.toggleRow}>
              <button type="button" className={styles.toggle} data-on={String(form.appDownloaded)} onClick={() => setFlag("appDownloaded", true)}>
                Yes
              </button>
              <button type="button" className={styles.toggle} data-on={String(!form.appDownloaded)} onClick={() => setFlag("appDownloaded", false)}>
                No
              </button>
            </div>
          </div>
          <div>
            <FieldLabel>Placed an order</FieldLabel>
            <div className={styles.toggleRow}>
              <button type="button" className={styles.toggle} data-on={String(form.orderPlaced)} onClick={() => setFlag("orderPlaced", true)}>
                Yes
              </button>
              <button type="button" className={styles.toggle} data-on={String(!form.orderPlaced)} onClick={() => setFlag("orderPlaced", false)}>
                No
              </button>
            </div>
          </div>
          {error ? <div className={styles.fieldError}>{error}</div> : null}
          <div className={styles.actions}>
            <Button type="submit" variant="primary" isLoading={save.isPending}>
              {editingId ? "Save changes" : "Add record"}
            </Button>
            {editingId ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY);
                  setError(null);
                }}
              >
                Cancel
              </Button>
            ) : null}
          </div>
        </div>
      </form>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Locality</th>
              <th>App</th>
              <th>Order</th>
              <th>When</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(records.data ?? []).length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className={styles.empty}>No records yet. Add the first customer above.</div>
                </td>
              </tr>
            ) : (
              (records.data ?? []).map((record) => (
                <tr key={record.id}>
                  <td>
                    {record.customerName}
                    <div className={styles.muted}>{record.phone}</div>
                    {record.notes ? <div className={styles.muted}>{record.notes}</div> : null}
                  </td>
                  <td>{record.locality}</td>
                  <td>
                    <Badge label={record.appDownloaded ? "Downloaded" : "Not yet"} tone={record.appDownloaded ? "green" : "amber"} />
                  </td>
                  <td>
                    <Badge label={record.orderPlaced ? "Ordered" : "No order"} tone={record.orderPlaced ? "green" : "grey"} />
                  </td>
                  <td>{formatRecordedAt(record.recordedAt)}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingId(record.id);
                          setForm({
                            customerName: record.customerName,
                            phone: record.phone,
                            locality: record.locality,
                            appDownloaded: record.appDownloaded,
                            orderPlaced: record.orderPlaced,
                            notes: record.notes,
                          });
                          setError(null);
                        }}
                      >
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setPendingDelete(record.id)}>
                        Delete
                      </Button>
                    </div>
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
        title="Delete this record?"
        description="This removes the customer from your stall records."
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
