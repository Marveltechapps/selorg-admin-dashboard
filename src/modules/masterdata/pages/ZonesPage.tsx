import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useCities, useZones, useCreateZone, useUpdateZone, useDeleteZone, type Zone, type ZoneInput } from "@/modules/masterdata/hooks/useZones";
import { ZoneMap } from "@/modules/masterdata/components/ZoneMap";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import styles from "./ZonesPage.module.css";

const STATUS_OPTS = ["Active", "inactive", "testing", "Pending"];
const TYPE_OPTS = ["Serviceable", "Restricted", "Expansion", "Hub"];

function statusTone(s: string): "green" | "amber" | "grey" | "blue" {
  const l = s.toLowerCase();
  if (l === "active") return "green";
  if (l === "testing" || l === "pending") return "amber";
  if (l === "expansion") return "blue";
  return "grey";
}

interface FormState {
  name: string;
  code: string;
  cityId: string;
  type: string;
  status: string;
  color: string;
  areaSqKm: string;
}

const EMPTY_FORM: FormState = { name: "", code: "", cityId: "", type: "Serviceable", status: "Active", color: "#3b82f6", areaSqKm: "" };

function zoneToForm(z: Zone): FormState {
  return {
    name: z.name,
    code: z.code ?? "",
    cityId: z.cityId ?? "",
    type: z.type ?? "Serviceable",
    status: z.status,
    color: z.color ?? "#3b82f6",
    areaSqKm: z.areaSqKm != null ? String(z.areaSqKm) : "",
  };
}

function formToInput(f: FormState): ZoneInput {
  return {
    name: f.name.trim(),
    code: f.code.trim() || undefined,
    cityId: f.cityId,
    type: f.type,
    status: f.status,
    color: f.color,
    areaSqKm: f.areaSqKm ? Number(f.areaSqKm) : undefined,
  };
}

export function ZonesPage() {
  const [search, setSearch] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const { data: zones, isLoading, isError, refetch, dataUpdatedAt } = useZones({ search, cityId: filterCity, status: filterStatus });
  const { data: cities } = useCities();
  const { data: stores } = useStoreRecords();
  const connected = useOpsConnection();
  const [focusId, setFocusId] = useState<string | null>(null);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Zone | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Zone | null>(null);

  const createZone = useCreateZone();
  const updateZone = useUpdateZone(editTarget?.id ?? "");
  const deleteZone = useDeleteZone();

  const canEdit = can("zones", "edit");

  function openCreate() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(z: Zone) {
    setEditTarget(z);
    setForm(zoneToForm(z));
    setFormOpen(true);
  }

  function handleSubmit() {
    const input = formToInput(form);
    if (!input.name) { pushToast("Zone name is required", "error"); return; }
    if (!input.cityId) { pushToast("City is required", "error"); return; }

    const mutation = editTarget ? updateZone : createZone;
    mutation.mutate(input as ZoneInput, {
      onSuccess: () => {
        pushToast(editTarget ? "Zone updated" : "Zone created", "success");
        setFormOpen(false);
      },
      onError: (e) => pushToast((e as Error).message, "error"),
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteZone.mutate(deleteTarget.id, {
      onSuccess: () => {
        pushToast("Zone deactivated", "success");
        setDeleteTarget(null);
      },
      onError: (e) => pushToast((e as Error).message, "error"),
    });
  }

  function setField(k: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load zones." onRetry={() => refetch()} />;

  const list = zones ?? [];
  const active = list.filter((z) => z.status.toLowerCase() === "active").length;
  const inactive = list.filter((z) => z.status.toLowerCase() === "inactive").length;
  const plottedStores = (stores ?? []).filter((s) => s.location?.coordinates?.length === 2).length;

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId="zones"
        kpis={[
          { value: String(list.length), label: "Total zones" },
          { value: String(active), label: "Active" },
          { value: String(inactive), label: "Inactive", color: inactive ? "var(--mu)" : undefined },
          { value: String(plottedStores), label: "Stores on map" },
        ]}
      />
      <LiveBar
        connected={connected}
        updatedAt={dataUpdatedAt}
        hint={connected ? "Updates as soon as a zone, city, or dark store location changes." : "Socket reconnecting — refreshing on a short timer."}
      />

      <ZoneMap zones={list} stores={stores ?? []} focusId={focusId} />

      <div className={styles.toolbar}>
        <input
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search zones..."
          aria-label="Search zones"
        />
        <select className={styles.filter} value={filterCity} onChange={(e) => setFilterCity(e.target.value)}>
          <option value="">All cities</option>
          {(cities ?? []).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select className={styles.filter} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUS_OPTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className={styles.spacer} />
        {canEdit ? (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={13} /> Add zone
          </Button>
        ) : null}
      </div>

      {list.length === 0 ? (
        <EmptyState title="No zones found" description="Add zones to define your serviceable areas." />
      ) : (
        <Card className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>City</th>
                  <th>Type</th>
                  <th>Area (km²)</th>
                  <th>Status</th>
                  {canEdit ? <th /> : null}
                </tr>
              </thead>
              <tbody>
                {list.map((z) => (
                  <tr key={z.id} onClick={() => setFocusId(z.id)} data-selected={focusId === z.id ? "true" : undefined}>
                    <td>
                      <span className={styles.colorDot} style={{ background: z.color ?? "#3b82f6" }} />
                      {z.name}
                    </td>
                    <td>{z.code ?? "—"}</td>
                    <td>{z.cityName ?? "—"}</td>
                    <td>{z.type ?? "—"}</td>
                    <td>{z.areaSqKm != null ? z.areaSqKm : "—"}</td>
                    <td><Badge label={z.status} tone={statusTone(z.status)} /></td>
                    {canEdit ? (
                      <td className={styles.actions} onClick={(e) => e.stopPropagation()}>
                        <button type="button" className={styles.iconBtn} onClick={() => openEdit(z)} title="Edit">
                          <Pencil size={13} />
                        </button>
                        {can("zones", "delete") ? (
                          <button type="button" className={styles.iconBtn} data-danger onClick={() => setDeleteTarget(z)} title="Delete">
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
        title={editTarget ? "Edit zone" : "Add zone"}
        footer={
          <div className={styles.dialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={createZone.isPending || updateZone.isPending}
              onClick={handleSubmit}
            >
              {editTarget ? "Save changes" : "Create zone"}
            </Button>
          </div>
        }
      >
        <div className={styles.form}>
          <label className={styles.label}>
            Name <span className={styles.req}>*</span>
            <input className={styles.input} value={form.name} onChange={setField("name")} placeholder="Zone name" />
          </label>
          <label className={styles.label}>
            Code
            <input className={styles.input} value={form.code} onChange={setField("code")} placeholder="e.g. ZONE-01" />
          </label>
          <label className={styles.label}>
            City <span className={styles.req}>*</span>
            <select className={styles.input} value={form.cityId} onChange={setField("cityId")}>
              <option value="">Select city</option>
              {(cities ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className={styles.label}>
            Type
            <select className={styles.input} value={form.type} onChange={setField("type")}>
              {TYPE_OPTS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className={styles.label}>
            Status
            <select className={styles.input} value={form.status} onChange={setField("status")}>
              {STATUS_OPTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className={styles.label}>
            Color
            <div className={styles.colorRow}>
              <input type="color" className={styles.colorInput} value={form.color} onChange={setField("color")} />
              <input className={styles.input} value={form.color} onChange={setField("color")} placeholder="#3b82f6" />
            </div>
          </label>
          <label className={styles.label}>
            Area (km²)
            <input className={styles.input} type="number" value={form.areaSqKm} onChange={setField("areaSqKm")} placeholder="0" min="0" step="0.01" />
          </label>
        </div>
      </Dialog>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="Deactivate zone"
        description={`This will mark "${deleteTarget?.name}" as inactive. Stores assigned to it will not be affected.`}
        footer={
          <div className={styles.dialogFooter}>
            <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" size="sm" isLoading={deleteZone.isPending} onClick={handleDelete}>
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
