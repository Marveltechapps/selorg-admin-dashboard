import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Search, Link2 } from "lucide-react";
import { api } from "@/lib/apiClient";
import { usePermission } from "@/hooks/usePermission";
import {
  warehouseUsersService,
  type CreateWarehouseUserPayload,
  type WarehouseUserMapping,
  type WarehouseRole,
  type WarehouseShift,
} from "@/services/warehouseUsers/warehouseUsersService";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useUiStore } from "@/store/uiStore";
import styles from "./WarehouseUsersPage.module.css";

interface WarehouseOption { _id: string; name: string; code: string; type?: string; }
interface SystemUser { id: string; name: string; email: string; role?: string; }

const ROLES: { value: WarehouseRole; label: string }[] = [
  { value: "manager", label: "Manager" },
  { value: "picker", label: "Picker" },
  { value: "delivery_boy", label: "Delivery Boy" },
];

const SHIFTS: { value: WarehouseShift; label: string }[] = [
  { value: "morning", label: "Morning (6 AM – 2 PM)" },
  { value: "afternoon", label: "Afternoon (2 PM – 10 PM)" },
  { value: "evening", label: "Evening (4 PM – 12 AM)" },
  { value: "night", label: "Night (10 PM – 6 AM)" },
  { value: "full_day", label: "Full Day" },
];

const ROLE_TONE: Record<WarehouseRole, "blue" | "amber" | "grey"> = {
  manager: "blue",
  picker: "amber",
  delivery_boy: "grey",
};

const EMPTY_FORM: CreateWarehouseUserPayload = {
  warehouseId: "",
  userId: "",
  name: "",
  email: "",
  phone: "",
  role: "picker",
  shift: "morning",
  status: true,
};

export function WarehouseUsersPage() {
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const canCreate = can("wh-users", "create");
  const canEdit = can("wh-users", "edit");
  const canDelete = can("wh-users", "delete");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateWarehouseUserPayload>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [filterWarehouse, setFilterWarehouse] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userDropOpen, setUserDropOpen] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<WarehouseUserMapping | null>(null);
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: warehouseRes } = useQuery({
    queryKey: ["warehouses-for-select"],
    queryFn: () => api.get<{ data?: WarehouseOption[] } | WarehouseOption[]>("/api/v1/admin/warehouses"),
    staleTime: 60_000,
  });
  const warehouses: WarehouseOption[] = Array.isArray(warehouseRes)
    ? warehouseRes
    : ((warehouseRes as { data?: WarehouseOption[] })?.data ?? []);
  const warehouseList = warehouses.filter((w) => w.type !== "dark_store");

  const { data: systemUsersRaw = [] } = useQuery({
    queryKey: ["admin-users-list"],
    queryFn: () => api.get<{ data?: SystemUser[]; list?: SystemUser[] } | SystemUser[]>("/api/v1/admin/users"),
    staleTime: 60_000,
    enabled: showForm,
    select: (res) => {
      if (Array.isArray(res)) return res as SystemUser[];
      const r = res as { data?: SystemUser[]; list?: SystemUser[] };
      return (r.data ?? r.list ?? []) as SystemUser[];
    },
  });

  const filteredUsers = userSearch.trim()
    ? systemUsersRaw.filter((u) => {
        const q = userSearch.toLowerCase();
        return u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
      })
    : systemUsersRaw;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["warehouse-users", filterWarehouse],
    queryFn: () => warehouseUsersService.list(filterWarehouse || undefined),
  });

  const { data: existingForWarehouse } = useQuery({
    queryKey: ["warehouse-users-check", form.warehouseId],
    queryFn: () => warehouseUsersService.list(form.warehouseId),
    enabled: !!form.warehouseId && showForm,
  });
  const warehouseHasManager = (existingForWarehouse?.items ?? []).some((u) => u.role === "manager");

  const createMutation = useMutation({
    mutationFn: warehouseUsersService.create,
    onSuccess: (_res, input) => {
      queryClient.invalidateQueries({ queryKey: ["warehouse-users"] });
      queryClient.invalidateQueries({ queryKey: ["warehouse-users-check"] });
      const wh = warehouseList.find((w) => w._id === input.warehouseId);
      pushToast(`${input.name} added to ${wh ? `${wh.name} (${wh.code})` : "the warehouse"}`, "success");
      setShowForm(false);
      setForm(EMPTY_FORM);
      setUserSearch("");
      setFormError(null);
    },
    onError: (err: Error) => setFormError(err.message ?? "Failed to create user."),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ item, status }: { item: WarehouseUserMapping; status: boolean }) =>
      warehouseUsersService.update(item._id, { status }),
    onSuccess: (_res, { item, status }) => {
      queryClient.invalidateQueries({ queryKey: ["warehouse-users"] });
      pushToast(`${item.name} ${status ? "activated" : "deactivated"}`, "success");
    },
    onError: (err: Error) => pushToast(`Couldn't change status: ${err.message}`, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (item: WarehouseUserMapping) => warehouseUsersService.remove(item._id),
    onSuccess: (_res, item) => {
      queryClient.invalidateQueries({ queryKey: ["warehouse-users"] });
      queryClient.invalidateQueries({ queryKey: ["warehouse-users-check"] });
      pushToast(`${item.name} removed`, "success");
      setPendingRemove(null);
    },
    onError: (err: Error) => pushToast(`Couldn't remove: ${err.message}`, "error"),
  });

  function set<K extends keyof CreateWarehouseUserPayload>(key: K, val: CreateWarehouseUserPayload[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function pickUser(u: SystemUser) {
    setForm((f) => ({ ...f, userId: u.id, name: f.name || u.name, email: f.email || u.email }));
    setUserSearch(u.name);
    setUserDropOpen(false);
  }

  function clearUser() {
    setForm((f) => ({ ...f, userId: "" }));
    setUserSearch("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.warehouseId) { setFormError("Select a warehouse."); return; }
    if (form.name.trim().length < 2) { setFormError("Full name is required."); return; }
    if (!form.email.trim()) { setFormError("Email is required."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setFormError("Enter a valid email."); return; }
    const phone = (form.phone ?? "").trim();
    if (phone && !/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(phone)) { setFormError("Enter a valid 10-digit Indian mobile number."); return; }
    if (form.role === "manager" && warehouseHasManager) {
      setFormError("This warehouse already has a manager. Only one manager is allowed per warehouse."); return;
    }
    setFormError(null);
    const payload = { ...form, name: form.name.trim(), email: form.email.trim(), phone, userId: form.userId || undefined };
    createMutation.mutate(payload);
  }

  function openForm() {
    setForm(EMPTY_FORM);
    setUserSearch("");
    setFormError(null);
    setShowForm(true);
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Warehouse Users</h2>
          <p className={styles.subtitle}>Create and manage staff assigned to warehouse locations.</p>
        </div>
        {canCreate && (
          <Button size="sm" onClick={openForm}>
            <Plus size={14} /> Add User
          </Button>
        )}
      </div>

      <div className={styles.filterRow}>
        <select
          className={styles.filterInput}
          value={filterWarehouse}
          onChange={(e) => setFilterWarehouse(e.target.value)}
        >
          <option value="">All warehouses</option>
          {warehouseList.map((w) => (
            <option key={w._id} value={w._id}>{w.name} ({w.code})</option>
          ))}
        </select>
        <span className={styles.count}>{total} staff member{total !== 1 ? "s" : ""}</span>
      </div>

      <Card className={styles.tableCard}>
        {isLoading ? (
          <p className={styles.empty}>Loading…</p>
        ) : isError ? (
          <p className={styles.error}>Failed to load warehouse users.</p>
        ) : items.length === 0 ? (
          <p className={styles.empty}>No staff members found. Click <strong>Add User</strong> to create one.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Warehouse</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Shift</th>
                <th>Linked User</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <span className={styles.storeName}>{item.warehouseName ?? "—"}</span>
                    {item.warehouseCode && <span className={styles.storeCode}> · {item.warehouseCode}</span>}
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
                    {item.userId
                      ? <span className={styles.linkedBadge}><Link2 size={10} /> Linked</span>
                      : <span className={styles.unlinkedText}>—</span>}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.toggleBtn}
                      disabled={!canEdit}
                      onClick={() => toggleMutation.mutate({ item, status: !item.status })}
                      title={canEdit ? (item.status ? "Click to deactivate" : "Click to activate") : undefined}
                    >
                      <Badge label={item.status ? "Active" : "Inactive"} tone={item.status ? "green" : "grey"} />
                    </button>
                  </td>
                  <td>
                    {canDelete && (
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => setPendingRemove(item)}
                        title="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Dialog
        open={showForm}
        onOpenChange={(open) => { if (!open) { setShowForm(false); setFormError(null); } }}
        title="Add Warehouse User"
        description="Create a new staff member and assign them to a warehouse."
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGrid}>

            {/* Warehouse — full width */}
            <label className={`${styles.label} ${styles.fullWidth}`}>
              Warehouse *
              <select
                className={styles.input}
                value={form.warehouseId}
                onChange={(e) => set("warehouseId", e.target.value)}
                required
              >
                <option value="">— Select warehouse —</option>
                {warehouseList.map((w) => (
                  <option key={w._id} value={w._id}>{w.name} ({w.code})</option>
                ))}
              </select>
            </label>

            {/* Manager warning */}
            {form.warehouseId && warehouseHasManager && form.role === "manager" && (
              <div className={`${styles.warnBox} ${styles.fullWidth}`}>
                This warehouse already has a manager. Only one manager is allowed per warehouse.
              </div>
            )}

            {/* Link System User — full width, optional */}
            <div className={`${styles.fullWidth}`}>
              <div className={styles.sectionLabel}>
                <Link2 size={11} /> Link to System User <span className={styles.optionalTag}>(optional — for action tracking)</span>
              </div>
              <div style={{ position: "relative" }}>
                <Search size={12} style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: "var(--mu)", pointerEvents: "none" }} />
                <input
                  className={styles.input}
                  style={{ paddingLeft: 28 }}
                  placeholder="Search admin users by name or email…"
                  value={userSearch}
                  onChange={(e) => { setUserSearch(e.target.value); setUserDropOpen(true); if (!e.target.value) clearUser(); }}
                  onFocus={() => setUserDropOpen(true)}
                  onBlur={() => setTimeout(() => setUserDropOpen(false), 150)}
                />
                {userDropOpen && (
                  <div className={styles.userDrop}>
                    {filteredUsers.length === 0 ? (
                      <div className={styles.userDropEmpty}>No users found</div>
                    ) : filteredUsers.slice(0, 8).map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        className={styles.userDropItem}
                        onMouseDown={(e) => { e.preventDefault(); pickUser(u); }}
                      >
                        <div>
                          <div className={styles.userDropName}>{u.name}</div>
                          <div className={styles.userDropEmail}>{u.email}</div>
                        </div>
                        {u.role && <span className={styles.userDropRole}>{u.role}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {form.userId && (
                <div className={styles.linkedConfirm}>
                  ✓ Linked to system user — actions in Goods Requests will be tracked to this account
                </div>
              )}
            </div>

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
                onChange={(e) => set("role", e.target.value as WarehouseRole)}
                required
              >
                {ROLES.map((r) => (
                  <option
                    key={r.value}
                    value={r.value}
                    disabled={r.value === "manager" && warehouseHasManager}
                  >
                    {r.label}{r.value === "manager" && warehouseHasManager ? " (already assigned)" : ""}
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
                onChange={(e) => set("shift", e.target.value as WarehouseShift)}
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
                checked={form.status ?? true}
                onChange={(e) => set("status", e.target.checked)}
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
              disabled={createMutation.isPending || (form.role === "manager" && warehouseHasManager)}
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
        description={`They will no longer be assigned to ${pendingRemove?.warehouseName ?? "this warehouse"}.`}
        confirmLabel="Remove"
        tone="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() => { if (pendingRemove) deleteMutation.mutate(pendingRemove); }}
      />
    </div>
  );
}
