import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { FieldLabel } from "@/components/ui/Input";
import { stallAdminApi } from "@/modules/stallManager/api";
import { warehouseCreateService } from "@/services/warehouseCreate/warehouseCreateService";
import { useUpdateUserAccess, useUserAccess } from "@/modules/system/hooks/useUsers";
import type { SystemUser } from "@/types/system";

/**
 * How a stored login role is scoped. Mirrors `admin-scope.service.ts` on the backend, which is
 * what actually enforces it; this only decides which controls to offer.
 */
type AccessKind =
  | { kind: "store"; label: string }
  | { kind: "warehouse"; label: string }
  | { kind: "stall" }
  | { kind: "optional"; label: string; warehouses: boolean }
  | { kind: "global" };

function accessKindFor(role: string): AccessKind {
  const key = role.toLowerCase().trim().replace(/[\s-]+/g, "_");
  if (["darkstore", "store_manager", "dark_store_manager"].includes(key)) return { kind: "store", label: "Dark store" };
  if (["warehouse", "warehouse_manager", "warehouse_ops", "production"].includes(key)) return { kind: "warehouse", label: "Warehouse" };
  if (key === "stall_manager") return { kind: "stall" };
  if (["admin", "operations_admin", "ops_admin"].includes(key)) return { kind: "optional", label: "Operations Admin", warehouses: true };
  if (["rider", "rider_manager", "rider_ops", "delivery_manager"].includes(key)) return { kind: "optional", label: "Rider Manager", warehouses: false };
  return { kind: "global" };
}

const selectStyle = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid var(--border)",
  background: "var(--bg)",
  color: "var(--tx)",
  fontSize: "0.875rem",
} as const;

const note = { marginTop: 8, fontSize: "0.78rem", color: "var(--tx-muted)", lineHeight: 1.45 } as const;

export function UserLocationAccessDialog({
  user,
  onClose,
  onSaved,
}: {
  user: SystemUser | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const access = useUserAccess(user?.id);
  const save = useUpdateUserAccess();
  const kind = accessKindFor(access.data?.role ?? "");
  const [selected, setSelected] = useState<string[]>([]);
  const [restrict, setRestrict] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!access.data) return;
    const refs = [access.data.primaryStoreId, ...access.data.assignedStores].filter(Boolean);
    setSelected([...new Set(refs)]);
    setRestrict(access.data.restrictToAssignment);
    setError("");
  }, [access.data]);

  const needsStores = kind.kind === "store" || kind.kind === "optional";
  const needsWarehouses = kind.kind === "warehouse" || (kind.kind === "optional" && kind.warehouses);
  const stores = useQuery({
    queryKey: ["access-dialog-stores"],
    queryFn: stallAdminApi.darkStores,
    enabled: Boolean(user) && needsStores,
    staleTime: 60_000,
  });
  const warehouses = useQuery({
    queryKey: ["access-dialog-warehouses"],
    queryFn: () => warehouseCreateService.list(),
    enabled: Boolean(user) && needsWarehouses,
    staleTime: 60_000,
  });
  const warehouseOptions = useMemo(
    () => (Array.isArray(warehouses.data) ? warehouses.data : warehouses.data?.data ?? []).filter((w) => w.type !== "dark_store"),
    [warehouses.data],
  );

  const toggle = (code: string) =>
    setSelected((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  function submit() {
    if ((kind.kind === "store" || kind.kind === "warehouse") && selected.length === 0) {
      setError(`Choose the ${kind.label.toLowerCase()} this user manages.`);
      return;
    }
    if (kind.kind === "optional" && restrict && selected.length === 0) {
      setError("Choose at least one location to restrict this user to.");
      return;
    }
    if (!user) return;
    setError("");
    save.mutate(
      {
        id: user.id,
        input: {
          assignedStores: selected,
          primaryStoreId: selected[0] ?? "",
          restrictToAssignment: kind.kind === "optional" ? restrict : false,
        },
      },
      {
        onSuccess: () => {
          onSaved(`${user.name}'s location access was updated. Their open sessions end on the next request.`);
          onClose();
        },
        onError: (err) => setError((err as Error).message || "Couldn't update location access"),
      },
    );
  }

  const editable = kind.kind === "store" || kind.kind === "warehouse" || kind.kind === "optional";

  return (
    <Dialog
      open={user !== null}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={`Location access · ${user?.name ?? "user"}`}
      description="Decides which dark stores and warehouses this user's data is limited to. Enforced by the server on every request."
      footer={
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button size="sm" variant="secondary" onClick={onClose} disabled={save.isPending}>Cancel</Button>
          {editable ? (
            <Button size="sm" variant="primary" isLoading={save.isPending} onClick={submit}>Save access</Button>
          ) : null}
        </div>
      }
    >
      {access.isLoading ? <div style={note}>Loading current access…</div> : null}
      {access.isError ? <div style={{ ...note, color: "var(--red-tx)" }}>Couldn't load this user's access.</div> : null}

      {access.data && kind.kind === "global" ? (
        <div style={note}>This role sees every location by design. Location access does not apply.</div>
      ) : null}

      {access.data && kind.kind === "stall" ? (
        <div style={note}>
          A stall manager's scope follows their container stall. Change it from Container Stalls → Managers.
          Current dark store: <strong>{access.data.primaryStoreId || "—"}</strong>
        </div>
      ) : null}

      {access.data && kind.kind === "store" ? (
        <div>
          <FieldLabel>Dark store</FieldLabel>
          <select value={selected[0] ?? ""} onChange={(e) => setSelected(e.target.value ? [e.target.value] : [])} style={selectStyle}>
            <option value="">Choose a dark store</option>
            {(stores.data ?? []).map((s) => <option key={s.id} value={s.code}>{s.name} · {s.code}</option>)}
          </select>
        </div>
      ) : null}

      {access.data && kind.kind === "warehouse" ? (
        <div>
          <FieldLabel>Warehouse</FieldLabel>
          <select value={selected[0] ?? ""} onChange={(e) => setSelected(e.target.value ? [e.target.value] : [])} style={selectStyle}>
            <option value="">Choose a warehouse</option>
            {warehouseOptions.map((w) => <option key={w._id} value={w.code}>{w.name} · {w.code}</option>)}
          </select>
        </div>
      ) : null}

      {access.data && kind.kind === "optional" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: "0.875rem" }}>
            <input type="checkbox" checked={restrict} onChange={(e) => setRestrict(e.target.checked)} style={{ marginTop: 3 }} />
            <span>
              <strong>Restrict to assigned locations</strong>
              <div style={note}>
                Off: this {kind.label} sees every location (the default). On: only the locations ticked below;
                data with no location link (customers, support, finance, payroll) is refused.
              </div>
            </span>
          </label>
          <div style={{ opacity: restrict ? 1 : 0.55 }}>
            <FieldLabel>Dark stores</FieldLabel>
            <div style={{ maxHeight: 180, overflowY: "auto", border: "1px solid var(--border)", borderRadius: 6, padding: 8 }}>
              {(stores.data ?? []).map((s) => (
                <label key={s.id} style={{ display: "flex", gap: 8, fontSize: "0.85rem", padding: "3px 0" }}>
                  <input type="checkbox" disabled={!restrict} checked={selected.includes(s.code)} onChange={() => toggle(s.code)} />
                  {s.name} · {s.code}
                </label>
              ))}
              {stores.isLoading ? <div style={note}>Loading…</div> : null}
            </div>
            {kind.warehouses ? (
              <>
                <div style={{ height: 10 }} />
                <FieldLabel>Warehouses</FieldLabel>
                <div style={{ maxHeight: 140, overflowY: "auto", border: "1px solid var(--border)", borderRadius: 6, padding: 8 }}>
                  {warehouseOptions.map((w) => (
                    <label key={w._id} style={{ display: "flex", gap: 8, fontSize: "0.85rem", padding: "3px 0" }}>
                      <input type="checkbox" disabled={!restrict} checked={selected.includes(w.code)} onChange={() => toggle(w.code)} />
                      {w.name} · {w.code}
                    </label>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {error ? <div style={{ marginTop: 10, fontSize: "0.8rem", fontWeight: 600, color: "var(--red-tx)" }}>{error}</div> : null}
    </Dialog>
  );
}
