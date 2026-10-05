import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  useVehicleTypes,
  useCreateVehicleType,
  useUpdateVehicleType,
  useDeleteVehicleType,
  type VehicleType,
  type VehicleTypeInput,
} from "@/modules/masterdata/hooks/useVehicleTypes";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import styles from "./VehiclesPage.module.css";

interface FormState {
  code: string;
  name: string;
  description: string;
  isActive: boolean;
  sortOrder: string;
}

const EMPTY_FORM: FormState = { code: "", name: "", description: "", isActive: true, sortOrder: "0" };

function vehicleToForm(v: VehicleType): FormState {
  return {
    code: v.code,
    name: v.name,
    description: v.description ?? "",
    isActive: v.isActive,
    sortOrder: String(v.sortOrder),
  };
}

function formToInput(f: FormState): VehicleTypeInput {
  return {
    code: f.code.trim(),
    name: f.name.trim(),
    description: f.description.trim() || undefined,
    isActive: f.isActive,
    sortOrder: Number(f.sortOrder) || 0,
  };
}

export function VehiclesPage() {
  const { data: vehicles, isLoading, isError, refetch } = useVehicleTypes();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<VehicleType | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<VehicleType | null>(null);

  const createVehicle = useCreateVehicleType();
  const updateVehicle = useUpdateVehicleType(editTarget?.id ?? "");
  const deleteVehicle = useDeleteVehicleType();

  const canEdit = can("vehicles", "edit");

  function openCreate() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(v: VehicleType) {
    setEditTarget(v);
    setForm(vehicleToForm(v));
    setFormOpen(true);
  }

  function handleSubmit() {
    const input = formToInput(form);
    if (!input.code) { pushToast("Code is required", "error"); return; }
    if (!input.name) { pushToast("Name is required", "error"); return; }

    const mutation = editTarget ? updateVehicle : createVehicle;
    mutation.mutate(input, {
      onSuccess: () => {
        pushToast(editTarget ? "Vehicle type updated" : "Vehicle type created", "success");
        setFormOpen(false);
      },
      onError: (e) => pushToast((e as Error).message, "error"),
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteVehicle.mutate(deleteTarget.id, {
      onSuccess: () => {
        pushToast("Vehicle type deactivated", "success");
        setDeleteTarget(null);
      },
      onError: (e) => pushToast((e as Error).message, "error"),
    });
  }

  function setField(k: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));
  }

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load vehicle types." onRetry={() => refetch()} />;

  const list = vehicles ?? [];
  const active = list.filter((v) => v.isActive).length;

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId="vehicles"
        kpis={[
          { value: String(list.length), label: "Vehicle types" },
          { value: String(active), label: "Active" },
          { value: String(list.length - active), label: "Inactive" },
        ]}
      />

      <div className={styles.toolbar}>
        <div className={styles.spacer} />
        {canEdit ? (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={13} /> Add vehicle type
          </Button>
        ) : null}
      </div>

      {list.length === 0 ? (
        <EmptyState title="No vehicle types" description="Add vehicle types used by your rider fleet." />
      ) : (
        <Card className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Sort order</th>
                  <th>Status</th>
                  {canEdit ? <th /> : null}
                </tr>
              </thead>
              <tbody>
                {list.map((v) => (
                  <tr key={v.id}>
                    <td><code className={styles.code}>{v.code}</code></td>
                    <td>{v.name}</td>
                    <td>{v.description ?? "—"}</td>
                    <td>{v.sortOrder}</td>
                    <td><Badge label={v.isActive ? "Active" : "Inactive"} tone={v.isActive ? "green" : "grey"} /></td>
                    {canEdit ? (
                      <td className={styles.actions}>
                        <button type="button" className={styles.iconBtn} onClick={() => openEdit(v)} title="Edit">
                          <Pencil size={13} />
                        </button>
                        {can("vehicles", "delete") ? (
                          <button type="button" className={styles.iconBtn} data-danger onClick={() => setDeleteTarget(v)} title="Deactivate">
                            <Trash2 size={13} />
                          </button>
                        ) : null}
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editTarget ? "Edit vehicle type" : "Add vehicle type"}
        footer={
          <div className={styles.dialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={createVehicle.isPending || updateVehicle.isPending}
              onClick={handleSubmit}
            >
              {editTarget ? "Save changes" : "Create"}
            </Button>
          </div>
        }
      >
        <div className={styles.form}>
          <label className={styles.label}>
            Code <span className={styles.req}>*</span>
            <input className={styles.input} value={form.code} onChange={setField("code")} placeholder="e.g. BIKE" />
          </label>
          <label className={styles.label}>
            Name <span className={styles.req}>*</span>
            <input className={styles.input} value={form.name} onChange={setField("name")} placeholder="e.g. Motorbike" />
          </label>
          <label className={styles.label}>
            Description
            <input className={styles.input} value={form.description} onChange={setField("description")} placeholder="Optional" />
          </label>
          <label className={styles.label}>
            Sort order
            <input className={styles.input} type="number" value={form.sortOrder} onChange={setField("sortOrder")} min="0" />
          </label>
          <label className={styles.checkLabel}>
            <input type="checkbox" checked={form.isActive} onChange={setField("isActive")} />
            Active
          </label>
        </div>
      </Dialog>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="Deactivate vehicle type"
        description={`This will mark "${deleteTarget?.name}" as inactive.`}
        footer={
          <div className={styles.dialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" size="sm" isLoading={deleteVehicle.isPending} onClick={handleDelete}>
              Deactivate
            </Button>
          </div>
        }
      >
        <div />
      </Dialog>
    </div>
  );
}
