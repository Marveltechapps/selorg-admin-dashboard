import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useRbacRoles } from "@/modules/roles/hooks/useRoles";
import type { AdminUserUpdate } from "@/services/system/usersService";
import type { SystemUser } from "@/types/system";

const selectStyle = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid var(--border)",
  background: "var(--bg)",
  color: "var(--tx)",
  fontSize: "0.875rem",
} as const;

const errorStyle = {
  color: "var(--red-tx, #dc2626)",
  fontSize: "0.82rem",
  padding: "8px 12px",
  background: "var(--red-bg, #fef2f2)",
  borderRadius: 6,
  marginBottom: 12,
} as const;

export function EditAdminUserDialog({
  user,
  onClose,
  onSubmit,
  isLoading,
}: {
  user: SystemUser | null;
  onClose: () => void;
  onSubmit: (input: AdminUserUpdate) => void;
  isLoading: boolean;
}) {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setDepartment(user.department ?? "");
      setError("");
    }
  }, [user]);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!name.trim()) { setError("Name is required"); return; }
    onSubmit({ name: name.trim(), department: department.trim() });
  }

  return (
    <Dialog
      open={user !== null}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={`Edit ${user?.name ?? "user"}`}
      description={user?.email}
      footer={
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button size="sm" variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button size="sm" variant="primary" isLoading={isLoading} onClick={() => submit()}>Save changes</Button>
        </div>
      }
    >
      {error ? <div style={errorStyle}>{error}</div> : null}
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <FieldLabel>Full name *</FieldLabel>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <FieldLabel>Department</FieldLabel>
          <Input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Operations" />
        </div>
      </form>
    </Dialog>
  );
}

export function EditUserRoleDialog({
  user,
  onClose,
  onSubmit,
  isLoading,
}: {
  user: SystemUser | null;
  onClose: () => void;
  onSubmit: (roleKey: string, roleName: string) => void;
  isLoading: boolean;
}) {
  const rbacRoles = useRbacRoles();
  const roles = rbacRoles.data ?? [];
  const currentKey = roles.find((r) => r.name === user?.role)?.key ?? "";
  const [roleKey, setRoleKey] = useState("");

  useEffect(() => {
    if (user) setRoleKey(currentKey);
  }, [user, currentKey]);

  const chosen = roles.find((r) => r.key === roleKey);
  const unchanged = !roleKey || roleKey === currentKey;
  const needsLocation = chosen && chosen.scope !== "global";

  return (
    <Dialog
      open={user !== null}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={`Change role for ${user?.name ?? "user"}`}
      description={`Current role: ${user?.role ?? "—"}. The new permissions apply on their next request.`}
      footer={
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button size="sm" variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button
            size="sm"
            variant="primary"
            isLoading={isLoading}
            disabled={unchanged}
            onClick={() => chosen && onSubmit(chosen.key, chosen.name)}
          >
            Save role
          </Button>
        </div>
      }
    >
      <FieldLabel>Role</FieldLabel>
      <select value={roleKey} onChange={(e) => setRoleKey(e.target.value)} style={selectStyle}>
        <option value="">{rbacRoles.isLoading ? "Loading roles…" : "Choose a role"}</option>
        {roles.map((r) => (
          <option key={r.key} value={r.key}>{r.name}</option>
        ))}
      </select>
      {rbacRoles.isError ? <div style={{ ...errorStyle, marginTop: 8 }}>Couldn't load roles.</div> : null}
      {needsLocation ? (
        <div style={{ marginTop: 8, fontSize: "0.78rem", color: "var(--tx-muted)" }}>
          {chosen.name} only sees its assigned {chosen.scope === "warehouse" ? "warehouse" : chosen.scope === "stall" ? "stall" : "dark store"}.
          Check the user's scope after changing the role.
        </div>
      ) : null}
    </Dialog>
  );
}
