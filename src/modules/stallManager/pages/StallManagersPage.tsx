import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldLabel, Input } from "@/components/ui/Input";
import { stallAdminApi, type IssuedCredentials } from "@/modules/stallManager/api";
import { usePermission } from "@/hooks/usePermission";
import styles from "@/modules/stallManager/stall.module.css";

const EMPTY_STALL = { name: "", darkStoreId: "", address: "" };
const EMPTY_MANAGER = { name: "", email: "", password: "", phone: "", stallId: "" };

export function StallManagersPage() {
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const canCreate = can("stall-managers", "create");
  const canEdit = can("stall-managers", "edit");
  const canDelete = can("stall-managers", "delete");
  const stores = useQuery({ queryKey: ["stall-dark-stores"], queryFn: stallAdminApi.darkStores, enabled: canCreate });
  const stalls = useQuery({ queryKey: ["container-stalls"], queryFn: stallAdminApi.stalls });
  const managers = useQuery({ queryKey: ["stall-managers"], queryFn: stallAdminApi.managers });

  const [stallForm, setStallForm] = useState(EMPTY_STALL);
  const [managerForm, setManagerForm] = useState(EMPTY_MANAGER);
  const [stallError, setStallError] = useState<string | null>(null);
  const [managerError, setManagerError] = useState<string | null>(null);
  const [issued, setIssued] = useState<IssuedCredentials | null>(null);
  const [resetFor, setResetFor] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{ kind: "manager" | "stall"; id: string; label: string } | null>(null);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["container-stalls"] }),
      queryClient.invalidateQueries({ queryKey: ["stall-managers"] }),
    ]);
  };

  const createStall = useMutation({
    mutationFn: stallAdminApi.createStall,
    onSuccess: async () => {
      setStallForm(EMPTY_STALL);
      setStallError(null);
      await refresh();
    },
    onError: (err: Error) => setStallError(err.message),
  });

  const createManager = useMutation({
    mutationFn: stallAdminApi.createManager,
    onSuccess: async (result) => {
      setIssued(result.credentials);
      setManagerForm(EMPTY_MANAGER);
      setManagerError(null);
      await refresh();
    },
    onError: (err: Error) => setManagerError(err.message),
  });

  const updateManager = useMutation({
    mutationFn: ({ id, body }: { id: string; body: { status?: "active" | "inactive"; password?: string } }) =>
      stallAdminApi.updateManager(id, body),
    onSuccess: async (result) => {
      if (result.credentials) setIssued(result.credentials);
      setResetFor(null);
      setResetPassword("");
      await refresh();
    },
    onError: (err: Error) => setManagerError(err.message),
  });

  const removeManager = useMutation({
    mutationFn: stallAdminApi.deleteManager,
    onSuccess: async () => {
      setPendingDelete(null);
      await refresh();
    },
    onError: (err: Error) => setManagerError(err.message),
  });
  const removeStall = useMutation({
    mutationFn: stallAdminApi.deleteStall,
    onSuccess: async () => {
      setPendingDelete(null);
      await refresh();
    },
    onError: (err: Error) => setStallError(err.message),
  });
  const setStallStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "inactive" }) =>
      stallAdminApi.setStallStatus(id, status),
    onSuccess: () => refresh(),
  });

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div>
          <div className={styles.title}>Stall managers</div>
          <div className={styles.sub}>
            Create a container stall in a dark store area, then issue a login for the person who runs it.
            The password is shown once.
          </div>
        </div>
      </div>

      {issued ? (
        <div className={styles.credentials}>
          <div className={styles.cardTitle}>Credentials issued</div>
          <div>
            Email <strong>{issued.email}</strong>
          </div>
          <div>
            Password <strong>{issued.password}</strong>
          </div>
          <div className={styles.muted}>Share these with the stall manager. They will not be shown again.</div>
          <div className={styles.actions}>
            <Button size="sm" variant="ghost" onClick={() => setIssued(null)}>
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      {canCreate ? (
      <div className={styles.grid}>
        <form
          className={styles.card}
          onSubmit={(event) => {
            event.preventDefault();
            setStallError(null);
            createStall.mutate(stallForm);
          }}
        >
          <div className={styles.cardTitle}>Add container stall</div>
          <div className={styles.fields}>
            <div>
              <FieldLabel>Dark store area</FieldLabel>
              <select
                className={styles.select}
                value={stallForm.darkStoreId}
                onChange={(event) => setStallForm((s) => ({ ...s, darkStoreId: event.target.value }))}
                required
              >
                <option value="">Select an active dark store</option>
                {(stores.data ?? []).map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.areaName} ({store.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel>Stall name</FieldLabel>
              <Input
                value={stallForm.name}
                onChange={(event) => setStallForm((s) => ({ ...s, name: event.target.value }))}
                placeholder="Adyar beach container"
                required
              />
            </div>
            <div>
              <FieldLabel>Stall address</FieldLabel>
              <Input
                value={stallForm.address}
                onChange={(event) => setStallForm((s) => ({ ...s, address: event.target.value }))}
                placeholder="Street and landmark"
                required
              />
            </div>
            {stores.data && stores.data.length === 0 ? (
              <div className={styles.fieldError}>No active dark stores yet. Add a dark store before creating a stall.</div>
            ) : null}
            {stallError ? <div className={styles.fieldError}>{stallError}</div> : null}
            <div className={styles.actions}>
              <Button type="submit" variant="primary" isLoading={createStall.isPending} disabled={!stallForm.darkStoreId}>
                Create stall
              </Button>
            </div>
          </div>
        </form>

        <form
          className={styles.card}
          onSubmit={(event) => {
            event.preventDefault();
            setManagerError(null);
            createManager.mutate(managerForm);
          }}
        >
          <div className={styles.cardTitle}>Add stall manager</div>
          <div className={styles.fields}>
            <div>
              <FieldLabel>Container stall</FieldLabel>
              <select
                className={styles.select}
                value={managerForm.stallId}
                onChange={(event) => setManagerForm((s) => ({ ...s, stallId: event.target.value }))}
                required
              >
                <option value="">Select a stall</option>
                {(stalls.data ?? [])
                  .filter((stall) => stall.status === "active")
                  .map((stall) => (
                    <option key={stall.id} value={stall.id}>
                      {stall.name} · {stall.areaName}
                      {stall.manager?.status === "active" ? " (has manager)" : ""}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <FieldLabel>Full name</FieldLabel>
              <Input
                value={managerForm.name}
                onChange={(event) => setManagerForm((s) => ({ ...s, name: event.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel>Work email</FieldLabel>
              <Input
                type="email"
                value={managerForm.email}
                onChange={(event) => setManagerForm((s) => ({ ...s, email: event.target.value }))}
                autoComplete="off"
                required
              />
            </div>
            <div>
              <FieldLabel>Mobile</FieldLabel>
              <Input
                value={managerForm.phone}
                onChange={(event) => setManagerForm((s) => ({ ...s, phone: event.target.value.replace(/\D/g, "").slice(0, 10) }))}
                inputMode="numeric"
                placeholder="10-digit mobile"
                required
              />
            </div>
            <div>
              <FieldLabel>Password</FieldLabel>
              <Input
                type="text"
                value={managerForm.password}
                onChange={(event) => setManagerForm((s) => ({ ...s, password: event.target.value }))}
                autoComplete="new-password"
                placeholder="At least 8 characters, with a letter and a number"
                required
              />
            </div>
            {managerError ? <div className={styles.fieldError}>{managerError}</div> : null}
            <div className={styles.actions}>
              <Button type="submit" variant="primary" isLoading={createManager.isPending} disabled={!managerForm.stallId}>
                Create login
              </Button>
            </div>
          </div>
        </form>
      </div>
      ) : null}
      {!canCreate && managerError ? <div className={styles.fieldError}>{managerError}</div> : null}
      {!canCreate && stallError ? <div className={styles.fieldError}>{stallError}</div> : null}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Manager</th>
              <th>Stall</th>
              <th>Dark store area</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(managers.data ?? []).length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className={styles.empty}>No stall managers yet. Create a stall, then issue a login.</div>
                </td>
              </tr>
            ) : (
              (managers.data ?? []).map((manager) => (
                <tr key={manager.id}>
                  <td>
                    <div>{manager.name}</div>
                    <div className={styles.muted}>
                      {manager.email} · {manager.phone || "—"}
                    </div>
                  </td>
                  <td>
                    <div>{manager.stallName || "—"}</div>
                    <div className={styles.muted}>{manager.stallCode}</div>
                  </td>
                  <td>{manager.areaName || manager.darkStoreName || "—"}</td>
                  <td>
                    <Badge label={manager.status === "active" ? "Active" : "Inactive"} tone={manager.status === "active" ? "green" : "grey"} />
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      {canEdit ? (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            isLoading={updateManager.isPending}
                            onClick={() =>
                              updateManager.mutate({
                                id: manager.id,
                                body: { status: manager.status === "active" ? "inactive" : "active" },
                              })
                            }
                          >
                            {manager.status === "active" ? "Deactivate" : "Reactivate"}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setResetFor(manager.id)}>
                            Reset password
                          </Button>
                        </>
                      ) : null}
                      {canDelete ? (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setPendingDelete({ kind: "manager", id: manager.id, label: manager.name })}
                        >
                          Delete
                        </Button>
                      ) : null}
                    </div>
                    {resetFor === manager.id ? (
                      <form
                        className={styles.actions}
                        onSubmit={(event) => {
                          event.preventDefault();
                          updateManager.mutate({ id: manager.id, body: { password: resetPassword } });
                        }}
                      >
                        <Input
                          value={resetPassword}
                          onChange={(event) => setResetPassword(event.target.value)}
                          placeholder="New password"
                          required
                        />
                        <Button size="sm" type="submit" variant="primary" isLoading={updateManager.isPending}>
                          Save
                        </Button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Stall</th>
              <th>Dark store area</th>
              <th>Address</th>
              <th>Manager</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(stalls.data ?? []).length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className={styles.empty}>No container stalls yet.</div>
                </td>
              </tr>
            ) : (
              (stalls.data ?? []).map((stall) => (
                <tr key={stall.id}>
                  <td>
                    <div>{stall.name}</div>
                    <div className={styles.muted}>{stall.code}</div>
                  </td>
                  <td>
                    {stall.areaName}
                    <div className={styles.muted}>{stall.darkStoreCode}</div>
                  </td>
                  <td>{stall.address}</td>
                  <td>{stall.manager ? `${stall.manager.name} (${stall.manager.status})` : "Unassigned"}</td>
                  <td>
                    <Badge label={stall.status === "active" ? "Active" : "Inactive"} tone={stall.status === "active" ? "green" : "grey"} />
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      {canEdit ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          isLoading={setStallStatus.isPending}
                          onClick={() =>
                            setStallStatus.mutate({
                              id: stall.id,
                              status: stall.status === "active" ? "inactive" : "active",
                            })
                          }
                        >
                          {stall.status === "active" ? "Deactivate stall" : "Activate stall"}
                        </Button>
                      ) : null}
                      {canDelete ? (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setPendingDelete({ kind: "stall", id: stall.id, label: stall.name })}
                        >
                          Delete
                        </Button>
                      ) : null}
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
        title={pendingDelete?.kind === "stall" ? `Delete ${pendingDelete.label}?` : `Delete ${pendingDelete?.label ?? "this manager"}?`}
        description={
          pendingDelete?.kind === "stall"
            ? "This removes the stall and the customer records stored on it. The manager account stays, without this stall."
            : "This removes the stall manager login and releases the stall."
        }
        confirmLabel="Delete"
        tone="danger"
        isLoading={removeManager.isPending || removeStall.isPending}
        onConfirm={() => {
          if (!pendingDelete) return;
          if (pendingDelete.kind === "stall") removeStall.mutate(pendingDelete.id);
          else removeManager.mutate(pendingDelete.id);
        }}
      />
    </div>
  );
}
