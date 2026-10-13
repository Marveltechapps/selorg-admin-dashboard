import { brand } from "@/brands";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { FieldLabel, Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatRecordedAt, stallSelfApi, type RecordInput } from "@/modules/stallManager/api";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import styles from "@/modules/stallManager/stall.module.css";

const EMPTY: RecordInput = {
  customerName: "",
  phone: "",
  locality: "",
  appDownloaded: false,
  orderPlaced: false,
  notes: "",
  stallId: "",
};

const istDay = (value: Date | string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(value));

/** Mirrors the API rule: employees may delete only records added today (IST). */
function recordedTodayIst(recordedAt: string): boolean {
  return !Number.isNaN(new Date(recordedAt).getTime()) && istDay(recordedAt) === istDay(new Date());
}

export function MyRecordsPage() {
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const canCreate = can("stall-my-records", "create");
  const canEdit = can("stall-my-records", "edit");
  const canDelete = can("stall-my-records", "delete");
  const pushToast = useUiStore((s) => s.pushToast);
  const dashboard = useQuery({ queryKey: ["stall-me"], queryFn: stallSelfApi.me });
  const records = useQuery({ queryKey: ["my-stall-records"], queryFn: stallSelfApi.records });
  const [formOpen, setFormOpen] = useState(false);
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
    onSuccess: async (record) => {
      pushToast(editingId ? `${record.customerName} updated` : `${record.customerName} added`, "success");
      closeForm();
      await refresh();
    },
    onError: (err: Error) => setError(err.message),
  });

  const remove = useMutation({
    mutationFn: stallSelfApi.deleteRecord,
    onSuccess: async () => {
      pushToast("Record deleted", "success");
      setPendingDelete(null);
      await refresh();
    },
    onError: (err: Error) => {
      pushToast(err.message || "Couldn't delete that record", "error");
      setPendingDelete(null);
    },
  });

  function closeForm() {
    setFormOpen(false);
    setForm(EMPTY);
    setEditingId(null);
    setError(null);
  }

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY);
    setError(null);
    setFormOpen(true);
  }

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
            {`Log the customer, whether they downloaded the ${brand.name} app, and whether they placed an order.`}
          </div>
        </div>
        {canCreate ? (
          <Button variant="primary" onClick={openAdd}>
            Add record
          </Button>
        ) : null}
      </div>

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!open) closeForm();
        }}
        title={editingId ? "Update record" : "Add record"}
        description="Customer name, mobile, locality, and whether they downloaded the app or placed an order."
        footer={
          <div className={styles.actions}>
            <Button type="button" variant="ghost" onClick={closeForm} disabled={save.isPending}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="stall-record-form"
              variant="primary"
              isLoading={save.isPending}
            >
              Save record
            </Button>
          </div>
        }
      >
      <form
        id="stall-record-form"
        onSubmit={(event) => {
          event.preventDefault();
          setError(null);
          save.mutate({ ...form, notes: form.notes?.trim() || undefined, stallId: form.stallId || undefined });
        }}
      >
        <div className={styles.grid}>
          {(dashboard.data?.stalls ?? []).length > 0 ? (
            <div>
              <FieldLabel>Stall</FieldLabel>
              <select
                className={styles.select}
                value={form.stallId ?? ""}
                onChange={(event) => setForm((s) => ({ ...s, stallId: event.target.value }))}
                required={!editingId}
                disabled={Boolean(editingId)}
              >
                <option value="">Choose a stall</option>
                {(dashboard.data?.stalls ?? []).filter((stall) => stall.canRecord !== false).map((stall) => (
                  <option key={stall.id} value={stall.id}>
                    {stall.name} · {stall.code}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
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
        </div>
      </form>
      </Dialog>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Stall</th>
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
                <td colSpan={7}>
                  <div className={styles.empty}>No records yet. Add the first customer.</div>
                </td>
              </tr>
            ) : (
              (records.data ?? []).map((record) => (
                <tr key={record.id}>
                  <td>
                    {record.customerName}
                    <div className={styles.muted}>{record.phone}</div>
                    {record.notes ? <div className={styles.muted}>{record.notes}</div> : null}
                    {record.managerName ? <div className={styles.muted}>Recorded by {record.managerName}</div> : null}
                  </td>
                  <td>
                    {record.stallName}
                    <div className={styles.muted}>{record.stallCode}</div>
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
                    {record.managerEmail.toLowerCase() === (dashboard.data?.manager.email || "").toLowerCase() ? (
                    <div className={styles.rowActions}>
                      {canEdit ? (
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
                            stallId: record.stallId,
                          });
                          setError(null);
                          setFormOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      ) : null}
                      {canDelete && recordedTodayIst(record.recordedAt) ? (
                        <Button size="sm" variant="ghost" onClick={() => setPendingDelete(record.id)}>
                          Delete
                        </Button>
                      ) : null}
                    </div>
                    ) : (
                      <span className={styles.muted}>Area record</span>
                    )}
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
        description="This removes the customer from your stall records. Only today's records can be deleted; older ones already count towards earnings."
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
