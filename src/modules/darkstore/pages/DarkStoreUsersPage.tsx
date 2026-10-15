import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import {
  darkStoreUsersService,
  type CreateDarkStoreStaffPayload,
  type DarkStoreRole,
  type DarkStoreShift,
  type LiveStorePerson,
} from "@/services/darkStoreUsers/darkStoreUsersService";
import { useStoreRecords, type DarkStoreRecord } from "@/modules/darkstore/hooks/useStores";
import { DARKSTORE_SPACING_KM, STALLS_PER_DARKSTORE } from "@/modules/darkstore/darkstoreNetwork";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { usePermission } from "@/hooks/usePermission";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useUiStore } from "@/store/uiStore";
import styles from "./DarkStoreUsersPage.module.css";

const ROLES: { value: DarkStoreRole; label: string }[] = [
  { value: "manager", label: "Manager" },
  { value: "picker", label: "Picker" },
  { value: "delivery_boy", label: "Delivery Boy" },
];

const SHIFTS: { value: DarkStoreShift; label: string }[] = [
  { value: "morning", label: "Morning (6 AM – 2 PM)" },
  { value: "afternoon", label: "Afternoon (2 PM – 10 PM)" },
  { value: "evening", label: "Evening (4 PM – 12 AM)" },
  { value: "night", label: "Night (10 PM – 6 AM)" },
  { value: "full_day", label: "Full Day" },
];

const ROLE_TONE: Record<DarkStoreRole, "blue" | "amber" | "grey"> = {
  manager: "blue",
  picker: "amber",
  delivery_boy: "grey",
};

const SOURCE_LABEL: Record<LiveStorePerson["source"], string> = {
  login: "Dashboard",
  store_staff: "Store user",
  picker_app: "Picker app",
  handheld: "Handheld",
};

const LIVE_ROLE: Record<LiveStorePerson["role"], string> = {
  manager: "Manager",
  picker: "Picker",
  rider: "Rider",
};

function storeDetailLine(store: DarkStoreRecord): string {
  const address = [store.address?.line1, store.address?.city, store.address?.state, store.address?.pincode].filter(Boolean).join(", ");
  const stalls = store.containerStalls;
  const stallLabel = `${stalls?.open ?? 0}/${stalls?.target ?? STALLS_PER_DARKSTORE} container stores`;
  return [address, `${DARKSTORE_SPACING_KM} km`, store.operatingHours ? `${store.operatingHours.open}–${store.operatingHours.close}` : "", stallLabel]
    .filter(Boolean)
    .join(" · ");
}

function StoreDetailCard({ store, staffCount }: { store: DarkStoreRecord; staffCount: number }) {
  const [lng, lat] = store.location?.coordinates ?? [0, 0];
  const address = [store.address?.line1, store.address?.line2, store.address?.city, store.address?.state, store.address?.pincode].filter(Boolean).join(", ");
  const stalls = store.containerStalls;
  return (
    <Card className={styles.storeCard}>
      <div className={styles.storeCardTop}>
        <div>
          <div className={styles.storeCardName}>{store.name}</div>
          <div className={styles.storeCode}>{store.code}{store.address?.city ? ` · ${store.address.city}` : ""}</div>
        </div>
        <Badge label={store.isActive ? "Active" : "Inactive"} tone={store.isActive ? "green" : "grey"} />
      </div>
      <div className={styles.storeFacts}>
        <span>{address || "No address"}</span>
        <span>{Number.isFinite(lat) && Number.isFinite(lng) ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : "No map pin"} · {DARKSTORE_SPACING_KM} km coverage</span>
        <span>{store.operatingHours?.open ?? "—"} – {store.operatingHours?.close ?? "—"}{store.contactPhone ? ` · ${store.contactPhone}` : ""}</span>
        <span>{stalls?.open ?? 0} / {stalls?.target ?? STALLS_PER_DARKSTORE} container stores{stalls?.areaCode ? ` · ${stalls.areaCode}` : ""} · {staffCount} staff</span>
      </div>
    </Card>
  );
}

function presenceLabel(person: { online?: boolean; onBreak?: boolean }): { label: string; tone: "green" | "amber" | "grey" } {
  if (person.onBreak) return { label: "On break", tone: "amber" };
  if (person.online) return { label: "Online", tone: "green" };
  return { label: "Offline", tone: "grey" };
}

const EMPTY_FORM: CreateDarkStoreStaffPayload = {
  darkStoreId: "",
  name: "",
  email: "",
  phone: "",
  role: "picker",
  shift: "morning",
  isActive: true,
};

export function DarkStoreUsersPage() {
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const canCreate = can("ds-users", "create");
  const canEdit = can("ds-users", "edit");
  const canDelete = can("ds-users", "delete");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateDarkStoreStaffPayload>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [filterStoreId, setFilterStoreId] = useState("");
  const [pendingRemove, setPendingRemove] = useState<{ id: string; name: string } | null>(null);
  const pushToast = useUiStore((s) => s.pushToast);
  const connected = useOpsConnection();
  const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

  const { data: storeRecords = [], isLoading: storesLoading, isError: storesError } = useStoreRecords();

  const { data, isLoading, isError, dataUpdatedAt } = useQuery({
    queryKey: ["darkstore-users", filterStoreId],
    queryFn: () => darkStoreUsersService.list(filterStoreId || undefined),
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });

  // Check if selected store already has a manager
  const { data: existingForStore } = useQuery({
    queryKey: ["darkstore-users-check", form.darkStoreId],
    queryFn: () => darkStoreUsersService.list(form.darkStoreId),
    enabled: !!form.darkStoreId && showForm,
  });
  const storeHasManager = (existingForStore?.items ?? []).some((s) => s.role === "manager");

  const createMutation = useMutation({
    mutationFn: darkStoreUsersService.create,
    onSuccess: (_res, payload) => {
      queryClient.invalidateQueries({ queryKey: ["darkstore-users"] });
      queryClient.invalidateQueries({ queryKey: ["darkstore-stores"] });
      pushToast(`${payload.name.trim()} added`, "success");
      setShowForm(false);
      setForm(EMPTY_FORM);
      setFormError(null);
    },
    onError: (err: Error) => setFormError(err.message ?? "Failed to create staff."),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; name: string; isActive: boolean }) =>
      darkStoreUsersService.update(id, { isActive }),
    onSuccess: (_res, { name, isActive }) => {
      queryClient.invalidateQueries({ queryKey: ["darkstore-users"] });
      queryClient.invalidateQueries({ queryKey: ["darkstore-stores"] });
      pushToast(`${name} ${isActive ? "activated" : "deactivated"}`, "success");
    },
    onError: (err) => pushToast(`Couldn't update status: ${errorText(err)}`, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id }: { id: string; name: string }) => darkStoreUsersService.remove(id),
    onSuccess: (_res, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["darkstore-users"] });
      queryClient.invalidateQueries({ queryKey: ["darkstore-stores"] });
      pushToast(`${name} removed`, "success");
      setPendingRemove(null);
    },
    onError: (err) => pushToast(`Couldn't remove: ${errorText(err)}`, "error"),
  });

  function set<K extends keyof CreateDarkStoreStaffPayload>(key: K, val: CreateDarkStoreStaffPayload[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.darkStoreId) { setFormError("Select a dark store."); return; }
    if (!form.name.trim()) { setFormError("Full name is required."); return; }
    if (!form.email.trim()) { setFormError("Email is required."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setFormError("Enter a valid email."); return; }
    if (form.role === "manager" && storeHasManager) {
      setFormError("This dark store already has a manager. Only one manager is allowed per store."); return;
    }
    setFormError(null);
    createMutation.mutate(form);
  }

  function openForm() {
    setForm(EMPTY_FORM);
    setFormError(null);
    setShowForm(true);
  }

  const items = data?.items ?? [];
  const storeById = new Map(storeRecords.map((store) => [store._id, store]));
  const visibleStores = filterStoreId ? storeRecords.filter((store) => store._id === filterStoreId) : storeRecords;
  const total = data?.total ?? 0;
  const live = data?.live ?? [];
  const onFloor = live.filter((person) => person.active && (person.online || person.onBreak));
  const onlineCount = onFloor.filter((person) => person.online).length;
  const breakCount = onFloor.filter((person) => person.onBreak).length;
  const updatedLabel = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "";

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Dark Store Users</h2>
          <p className={styles.subtitle}>Create and manage staff assigned to dark store locations.</p>
        </div>
        {canCreate && (
          <Button size="sm" onClick={openForm}>
            <Plus size={14} /> Add User
          </Button>
        )}
      </div>

      <div className={styles.filterRow}>
        <select
          className={styles.filterSelect}
          value={filterStoreId}
          onChange={(e) => setFilterStoreId(e.target.value)}
        >
          <option value="">All dark stores</option>
          {storeRecords.map((s) => (
            <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
          ))}
        </select>
        <span className={styles.count}>{total} staff member{total !== 1 ? "s" : ""}</span>
        <span className={styles.livePill} data-live={connected}>
          {connected ? "Live" : "Refreshing every 15s"}
          {updatedLabel ? ` · ${updatedLabel}` : ""}
        </span>
      </div>

      <Card className={styles.liveCard}>
        <div className={styles.liveHeader}>
          <div>
            <div className={styles.liveTitle}>On the floor now</div>
            <div className={styles.liveMeta}>
              {onlineCount} online · {breakCount} on break
            </div>
          </div>
        </div>
        {onFloor.length === 0 ? (
          <p className={styles.liveEmpty}>Nobody is online at {filterStoreId ? "this store" : "the dark stores"} right now.</p>
        ) : (
          <div className={styles.liveGrid}>
            {onFloor.map((person) => {
              const presence = presenceLabel(person);
              return (
                <div key={`${person.source}-${person.darkStoreId}-${person.id}`} className={styles.livePerson}>
                  <div className={styles.livePersonTop}>
                    <span className={styles.liveName}>{person.name}</span>
                    <Badge label={presence.label} tone={presence.tone} />
                  </div>
                  <div className={styles.livePersonMeta}>
                    {LIVE_ROLE[person.role]} · {SOURCE_LABEL[person.source]}
                  </div>
                  <div className={styles.livePersonMeta}>
                    {person.darkStoreName}{person.darkStoreCode ? ` · ${person.darkStoreCode}` : ""}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {storesLoading ? (
        <p className={styles.empty}>Loading dark stores…</p>
      ) : storesError ? (
        <p className={styles.error}>Couldn't load dark store details.</p>
      ) : visibleStores.length === 0 ? (
        <p className={styles.empty}>No dark stores yet. Add one from Dark Store Network.</p>
      ) : (
        <div className={styles.storeGrid}>
          {visibleStores.map((store) => (
            <StoreDetailCard key={store._id} store={store} staffCount={items.filter((item) => String(item.darkStoreId) === store._id).length} />
          ))}
        </div>
      )}

      <Card className={styles.tableCard}>
        {isLoading ? (
          <p className={styles.empty}>Loading…</p>
        ) : isError ? (
          <p className={styles.error}>Failed to load staff.</p>
        ) : items.length === 0 ? (
          <p className={styles.empty}>No staff members found. Click <strong>Add User</strong> to create one.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Dark Store</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Shift</th>
                <th>Presence</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const presence = presenceLabel(item);
                const store = storeById.get(String(item.darkStoreId));
                const storeName = store?.name || item.darkStoreName || "—";
                const storeCode = store?.code || item.darkStoreCode;
                return (
                <tr key={item._id}>
                  <td>
                    <span className={styles.storeName}>{storeName}</span>
                    {storeCode ? <span className={styles.storeCode}> · {storeCode}</span> : null}
                    {store ? <div className={styles.storeDetail}>{storeDetailLine(store)}</div> : null}
                  </td>
                  <td className={styles.nameCell}>{item.name}</td>
                  <td className={styles.emailCell}>{item.email}</td>
                  <td className={styles.phoneCell}>{item.phone || "—"}</td>
                  <td>
                    <Badge label={ROLES.find((r) => r.value === item.role)?.label ?? item.role} tone={ROLE_TONE[item.role]} />
                  </td>
                  <td className={styles.shiftCell}>
                    {SHIFTS.find((s) => s.value === item.shift)?.label.split(" ")[0] ?? item.shift}
                  </td>
                  <td>
                    {item.isActive ? (
                      <Badge label={presence.label} tone={presence.tone} />
                    ) : (
                      <span className={styles.phoneCell}>—</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.toggleBtn}
                      disabled={!canEdit || toggleMutation.isPending}
                      onClick={() => toggleMutation.mutate({ id: item._id, name: item.name, isActive: !item.isActive })}
                      title={canEdit ? (item.isActive ? "Click to deactivate" : "Click to activate") : undefined}
                    >
                      <Badge label={item.isActive ? "Active" : "Inactive"} tone={item.isActive ? "green" : "grey"} />
                    </button>
                  </td>
                  <td>
                    {canDelete && (
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => setPendingRemove({ id: item._id, name: item.name })}
                        title="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      <Dialog
        open={showForm}
        onOpenChange={(open) => { if (!open) { setShowForm(false); setFormError(null); } }}
        title="Add Dark Store User"
        description="Create a new staff member and assign them to a dark store."
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            {/* Dark Store — full width */}
            <label className={`${styles.label} ${styles.fullWidth}`}>
              Dark Store *
              <select
                className={styles.input}
                value={form.darkStoreId}
                onChange={(e) => set("darkStoreId", e.target.value)}
                required
              >
                <option value="">— Select dark store —</option>
                {storeRecords.map((s) => (
                  <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
                ))}
              </select>
            </label>

            {/* Manager warning */}
            {form.darkStoreId && storeHasManager && form.role === "manager" && (
              <div className={`${styles.warnBox} ${styles.fullWidth}`}>
                This dark store already has a manager. Only one manager is allowed per store.
              </div>
            )}

            {/* Full Name */}
            <label className={styles.label}>
              Full Name *
              <input
                className={styles.input}
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Ravi Kumar"
                required
              />
            </label>

            {/* Email */}
            <label className={styles.label}>
              Email *
              <input
                className={styles.input}
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="ravi@example.com"
                required
              />
            </label>

            {/* Phone */}
            <label className={styles.label}>
              Phone
              <input
                className={styles.input}
                value={form.phone ?? ""}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+91 98765 43210"
              />
            </label>

            {/* Role */}
            <label className={styles.label}>
              Role *
              <select
                className={styles.input}
                value={form.role}
                onChange={(e) => set("role", e.target.value as DarkStoreRole)}
                required
              >
                {ROLES.map((r) => (
                  <option
                    key={r.value}
                    value={r.value}
                    disabled={r.value === "manager" && storeHasManager}
                  >
                    {r.label}{r.value === "manager" && storeHasManager ? " (already assigned)" : ""}
                  </option>
                ))}
              </select>
            </label>

            {/* Shift — full width */}
            <label className={`${styles.label} ${styles.fullWidth}`}>
              Shift *
              <select
                className={styles.input}
                value={form.shift}
                onChange={(e) => set("shift", e.target.value as DarkStoreShift)}
                required
              >
                {SHIFTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>

            {/* Active */}
            <label className={`${styles.checkLabel} ${styles.fullWidth}`}>
              <input
                type="checkbox"
                checked={form.isActive ?? true}
                onChange={(e) => set("isActive", e.target.checked)}
              />
              Active
            </label>
          </div>

          {formError && <p className={styles.error}>{formError}</p>}

          <div className={styles.formActions}>
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button
              type="submit"
              size="sm"
              disabled={createMutation.isPending || (form.role === "manager" && storeHasManager)}
            >
              {createMutation.isPending ? "Saving…" : "Create User"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!pendingRemove}
        onOpenChange={(open) => { if (!open) setPendingRemove(null); }}
        title={`Remove ${pendingRemove?.name ?? "staff member"}?`}
        description="They lose access to this dark store. This can't be undone."
        confirmLabel="Remove"
        tone="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() => pendingRemove && deleteMutation.mutate(pendingRemove)}
      />
    </div>
  );
}
