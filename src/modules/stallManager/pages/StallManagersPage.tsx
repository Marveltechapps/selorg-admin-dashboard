import { useDeferredValue, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { stallAdminApi, type ContainerStallRow, type IssuedCredentials, type StallManagerRow } from "@/modules/stallManager/api";
import { Field, KEY, Pager, Select } from "@/modules/stallNetwork/parts";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import styles from "@/modules/stallManager/stall.module.css";
import net from "@/modules/stallNetwork/network.module.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;
const NAME_RE = /^[\p{L} .'-]+$/u;
const MAX_STALLS = 20;

type Status = "" | "active" | "inactive";
type Sort = "name" | "area" | "stalls" | "status";
interface ManagerForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  darkStoreId: string;
  stallIds: string[];
}
const EMPTY: ManagerForm = { name: "", email: "", phone: "", password: "", darkStoreId: "", stallIds: [] };

function passwordProblem(p: string): string | undefined {
  if (p.length < 8) return "At least 8 characters";
  if (p.length > 72) return "72 characters or fewer";
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return "Include a letter and a number";
  return undefined;
}

function generatePassword(): string {
  const letters = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ";
  const digits = "23456789";
  const all = letters + digits;
  const bytes = crypto.getRandomValues(new Uint32Array(12));
  const chars = Array.from(bytes, (b) => all[b % all.length]);
  chars[0] = letters[bytes[0]! % letters.length]!;
  chars[1] = digits[bytes[1]! % digits.length]!;
  return chars.join("");
}

function validateForm(f: ManagerForm): Partial<Record<keyof ManagerForm, string>> {
  const e: Partial<Record<keyof ManagerForm, string>> = {};
  if (f.name.trim().length < 2) e.name = "Manager name is required";
  else if (!NAME_RE.test(f.name.trim())) e.name = "Letters, spaces, dots and hyphens only";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid work email";
  if (!PHONE_RE.test(f.phone)) e.phone = "Enter a valid 10-digit Indian mobile number";
  const pw = passwordProblem(f.password);
  if (pw) e.password = pw;
  if (!f.darkStoreId) e.darkStoreId = "Choose the dark store area";
  if (!f.stallIds.length) e.stallIds = "Choose at least one stall";
  else if (f.stallIds.length > MAX_STALLS) e.stallIds = `At most ${MAX_STALLS} stalls`;
  return e;
}

/** Areas that have at least one open stall, from the stall list. */
function areasOf(stalls: ContainerStallRow[]) {
  const map = new Map<string, string>();
  for (const s of stalls) if (s.status !== "inactive") map.set(s.darkStoreId, s.areaName || s.darkStoreName);
  return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
}

function StallPicker({
  stalls,
  managerId,
  selected,
  onChange,
}: {
  stalls: ContainerStallRow[];
  managerId?: string;
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  if (!stalls.length) return <div className={styles.empty}>No open stalls in this area. Create one in Container Stalls → Stall Directory.</div>;
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table} aria-label="Assigned Stalls">
        <thead>
          <tr>
            <th />
            <th>Stall</th>
            <th>Status</th>
            <th>Current manager</th>
          </tr>
        </thead>
        <tbody>
          {stalls.map((s) => {
            const takenBy = s.manager && s.manager.status === "active" && s.manager.id !== managerId ? s.manager.name : null;
            const checked = selected.includes(s.id);
            return (
              <tr key={s.id}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Assign ${s.code}`}
                    checked={checked}
                    disabled={!!takenBy}
                    onChange={() => onChange(checked ? selected.filter((id) => id !== s.id) : [...selected, s.id])}
                  />
                </td>
                <td>
                  <div>{s.name}</div>
                  <div className={styles.muted}>{s.code}</div>
                </td>
                <td>{s.status.replace(/_/g, " ")}</td>
                <td>{takenBy ? `${takenBy} (active)` : s.manager?.id === managerId && managerId ? "This manager" : s.manager ? `${s.manager.name} (inactive)` : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function StallManagersPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const canCreate = can("stall-managers", "create");
  const canEdit = can("stall-managers", "edit");
  const canDelete = can("stall-managers", "delete");
  const stalls = useQuery({ queryKey: ["container-stalls"], queryFn: stallAdminApi.stalls });
  const managers = useQuery({ queryKey: ["stall-managers"], queryFn: stallAdminApi.managers });

  const [q, setQ] = useState("");
  const deferredQ = useDeferredValue(q);
  const [status, setStatus] = useState<Status>("");
  const [area, setArea] = useState("");
  const [sort, setSort] = useState<{ by: Sort; dir: 1 | -1 }>({ by: "name", dir: 1 });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  const [issued, setIssued] = useState<IssuedCredentials | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<ManagerForm>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [assigning, setAssigning] = useState<StallManagerRow | null>(null);
  const [assignArea, setAssignArea] = useState("");
  const [assignIds, setAssignIds] = useState<string[]>([]);
  const [assignNote, setAssignNote] = useState("");
  const [assignError, setAssignError] = useState<string | null>(null);
  const [toggling, setToggling] = useState<StallManagerRow | null>(null);
  const [resetting, setResetting] = useState<StallManagerRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [deleting, setDeleting] = useState<StallManagerRow | null>(null);

  const allStalls = stalls.data ?? [];
  const areaOptions = useMemo(() => areasOf(allStalls), [allStalls]);
  const openIn = (storeId: string) => allStalls.filter((s) => s.darkStoreId === storeId && s.status !== "inactive");

  const rows = useMemo(() => {
    const term = deferredQ.trim().toLowerCase();
    const list = (managers.data ?? []).filter((m) => {
      if (status && m.status !== status) return false;
      if (area && m.darkStoreId !== area) return false;
      if (!term) return true;
      return [m.name, m.email, m.phone, m.areaName, ...m.stalls.map((s) => `${s.code} ${s.name}`)].join(" ").toLowerCase().includes(term);
    });
    const key = (m: StallManagerRow): string | number =>
      sort.by === "stalls" ? m.stalls.length : sort.by === "area" ? m.areaName.toLowerCase() : sort.by === "status" ? m.status : m.name.toLowerCase();
    return list.sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0) * sort.dir);
  }, [managers.data, deferredQ, status, area, sort]);
  const pageRows = rows.slice((page - 1) * limit, page * limit);
  const managerAreas = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of managers.data ?? []) if (m.darkStoreId) map.set(m.darkStoreId, m.areaName || m.darkStoreName);
    return [...map.entries()];
  }, [managers.data]);

  const refresh = async (message: string) => {
    toast(message, "success");
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["container-stalls"] }),
      qc.invalidateQueries({ queryKey: ["stall-managers"] }),
      qc.invalidateQueries({ queryKey: KEY }),
    ]);
  };

  const create = useMutation({
    mutationFn: () =>
      stallAdminApi.createManager({ name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone, password: form.password, stallIds: form.stallIds }),
    onSuccess: async (r) => {
      setAdding(false);
      setIssued(r.credentials);
      await refresh(`${r.manager.name} can now sign in to run ${r.manager.stalls.map((s) => s.code).join(", ")}`);
    },
    onError: (err: Error) => setServerError(err.message),
  });
  const assign = useMutation({
    mutationFn: () => stallAdminApi.assignStalls(assigning!.id, { stallIds: assignIds, note: assignNote.trim() || undefined }),
    onSuccess: async (m) => {
      setAssigning(null);
      await refresh(`${m.name} now runs ${m.stalls.length} stall(s): ${m.stalls.map((s) => s.code).join(", ")}`);
    },
    onError: (err: Error) => setAssignError(err.message),
  });
  const toggle = useMutation({
    mutationFn: (m: StallManagerRow) => stallAdminApi.updateManager(m.id, { status: m.status === "active" ? "inactive" : "active" }),
    onSuccess: async (r) => {
      setToggling(null);
      await refresh(`${r.manager.name} ${r.manager.status === "active" ? "reactivated" : "deactivated — they can no longer sign in"}`);
    },
    onError: (err: Error) => toast(err.message, "error"),
  });
  const reset = useMutation({
    mutationFn: () => stallAdminApi.updateManager(resetting!.id, { password: newPassword }),
    onSuccess: async (r) => {
      setResetting(null);
      if (r.credentials) setIssued(r.credentials);
      await refresh(`Password reset for ${r.manager.name}`);
    },
    onError: (err: Error) => toast(err.message, "error"),
  });
  const remove = useMutation({
    mutationFn: (m: StallManagerRow) => stallAdminApi.deleteManager(m.id),
    onSuccess: async () => {
      const name = deleting?.name;
      setDeleting(null);
      await refresh(`${name} deleted; their stalls are free to assign`);
    },
    onError: (err: Error) => toast(err.message, "error"),
  });

  const errors = touched ? validateForm(form) : {};
  const openAdd = () => {
    setForm(EMPTY);
    setTouched(false);
    setServerError(null);
    setAdding(true);
  };
  const submitAdd = () => {
    setTouched(true);
    setServerError(null);
    if (create.isPending || Object.keys(validateForm(form)).length) return;
    create.mutate();
  };
  const openAssign = (m: StallManagerRow) => {
    setAssignArea(m.darkStoreId || areaOptions[0]?.[0] || "");
    setAssignIds(m.stalls.map((s) => s.id));
    setAssignNote("");
    setAssignError(null);
    setAssigning(m);
  };
  const assignProblem = !assignIds.length
    ? "Choose at least one stall"
    : assignIds.length > MAX_STALLS
      ? `At most ${MAX_STALLS} stalls`
      : assigning && [...assignIds].sort().join() === assigning.stalls.map((s) => s.id).sort().join()
        ? "No change yet"
        : undefined;
  const header = (by: Sort, label: string) => (
    <th aria-sort={sort.by === by ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
      <button
        type="button"
        className={net.sortBtn}
        onClick={() => {
          setSort((s) => ({ by, dir: s.by === by && s.dir === 1 ? -1 : 1 }));
          setPage(1);
        }}
      >
        {label}
        {sort.by === by ? (sort.dir === 1 ? " ▲" : " ▼") : ""}
      </button>
    </th>
  );
  const filtered = !!(q || status || area);

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div>
          <div className={styles.title}>Stall managers</div>
          <div className={styles.sub}>
            People who run container stalls and record customers in the stall app. A manager signs in to one dark store area and can run several of its stalls. Stalls
            themselves are created and retired in Container Stalls → Stall Directory.
          </div>
        </div>
        {canCreate ? (
          <Button variant="primary" onClick={openAdd}>
            Add manager
          </Button>
        ) : null}
      </div>

      {issued ? (
        <div className={styles.credentials} role="status">
          <div className={styles.cardTitle}>Credentials issued</div>
          <div>
            Email <strong>{issued.email}</strong>
          </div>
          <div>
            Password <strong>{issued.password}</strong>
          </div>
          <div className={styles.muted}>Share these with the stall manager. They will not be shown again.</div>
          <div className={styles.actions}>
            <Button size="sm" variant="ghost" onClick={() => navigator.clipboard?.writeText(`${issued.email}\n${issued.password}`).then(() => toast("Copied", "success"))}>
              Copy
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setIssued(null)}>
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      <form
        className={styles.filters}
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          void managers.refetch();
        }}
      >
        <div className={net.search}>
          <Input value={q} onChange={(e) => (setQ(e.target.value), setPage(1))} placeholder="Search name, email, mobile or stall" aria-label="Search" />
        </div>
        <Select value={status} onChange={(v) => (setStatus(v as Status), setPage(1))}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
        <Select value={area} onChange={(v) => (setArea(v), setPage(1))}>
          <option value="">All areas</option>
          {managerAreas.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="secondary">
          Search
        </Button>
        {filtered ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setQ("");
              setStatus("");
              setArea("");
              setPage(1);
            }}
          >
            Clear filters
          </Button>
        ) : null}
      </form>

      <div className={styles.tableWrap}>
        <table className={styles.table} aria-label="Stall Managers">
          <thead>
            <tr>
              {header("name", "Manager")}
              {header("area", "Dark store area")}
              {header("stalls", "Assigned stalls")}
              {header("status", "Status")}
              <th />
            </tr>
          </thead>
          <tbody>
            {managers.isLoading ? (
              <tr>
                <td colSpan={5}>
                  <div className={styles.empty}>Loading stall managers…</div>
                </td>
              </tr>
            ) : managers.isError ? (
              <tr>
                <td colSpan={5}>
                  <div className={styles.empty}>
                    {managers.error instanceof Error ? managers.error.message : "Couldn't load stall managers"}{" "}
                    <Button size="sm" variant="ghost" onClick={() => managers.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !pageRows.length ? (
              <tr>
                <td colSpan={5}>
                  <div className={styles.empty}>{filtered ? "No managers match these filters." : "No stall managers yet. Use Add manager to issue a login."}</div>
                </td>
              </tr>
            ) : (
              pageRows.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div>{m.name}</div>
                    <div className={styles.muted}>
                      {m.email} · {m.phone || "—"}
                    </div>
                  </td>
                  <td>{m.areaName || m.darkStoreName || "—"}</td>
                  <td>
                    {m.stalls.length ? (
                      <>
                        <div>{m.stalls.length} stall(s)</div>
                        <div className={styles.muted}>{m.stalls.map((s) => s.code).join(", ")}</div>
                      </>
                    ) : (
                      <span className={styles.muted}>None</span>
                    )}
                  </td>
                  <td>
                    <Badge label={m.status === "active" ? "Active" : "Inactive"} tone={m.status === "active" ? "green" : "grey"} />
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      {canEdit ? (
                        <>
                          <Button size="sm" variant="secondary" onClick={() => openAssign(m)}>
                            Assign stalls
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setToggling(m)}>
                            {m.status === "active" ? "Deactivate" : "Reactivate"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setNewPassword(generatePassword());
                              setResetting(m);
                            }}
                          >
                            Reset password
                          </Button>
                        </>
                      ) : null}
                      {canDelete ? (
                        <Button size="sm" variant="danger" onClick={() => setDeleting(m)}>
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
      <div className={net.toolbar}>
        <Pager page={page} limit={limit} total={rows.length} onPage={setPage} />
        <Select value={String(limit)} onChange={(v) => (setLimit(Number(v)), setPage(1))}>
          {[10, 25, 50].map((n) => (
            <option key={n} value={n}>
              {n} per page
            </option>
          ))}
        </Select>
      </div>

      <Dialog
        open={adding}
        onOpenChange={(o) => !o && !create.isPending && setAdding(false)}
        title="Add manager"
        description="Creates a stall-app login for one dark store area. The password is shown once."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAdding(false)} disabled={create.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submitAdd} isLoading={create.isPending} disabled={create.isPending}>
              Create login
            </Button>
          </>
        }
      >
        {serverError ? <div className={net.banner}>{serverError}</div> : null}
        <div className={net.formGrid}>
          <Field label="Full name" error={errors.name}>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} />
          </Field>
          <Field label="Mobile" error={errors.phone}>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              inputMode="numeric"
              placeholder="10-digit mobile"
            />
          </Field>
          <Field label="Work email" error={errors.email}>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" maxLength={120} />
          </Field>
          <Field label="Password" error={errors.password} hint="At least 8 characters with a letter and a number">
            <div className={styles.actions}>
              <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" maxLength={72} />
              <Button type="button" size="sm" variant="ghost" onClick={() => setForm({ ...form, password: generatePassword() })}>
                Generate
              </Button>
            </div>
          </Field>
          <Field label="Dark store area" error={errors.darkStoreId} full>
            <Select value={form.darkStoreId} onChange={(darkStoreId) => setForm({ ...form, darkStoreId, stallIds: [] })} invalid={!!errors.darkStoreId}>
              <option value="">Select an area</option>
              {areaOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Select>
          </Field>
          {form.darkStoreId ? (
            <Field label={`Stalls to run (${form.stallIds.length} selected)`} error={errors.stallIds} full>
              <StallPicker stalls={openIn(form.darkStoreId)} selected={form.stallIds} onChange={(stallIds) => setForm({ ...form, stallIds })} />
            </Field>
          ) : null}
        </div>
      </Dialog>

      <Dialog
        open={assigning !== null}
        onOpenChange={(o) => !o && !assign.isPending && setAssigning(null)}
        title={`Assign stalls · ${assigning?.name ?? ""}`}
        description="Tick the stalls this manager runs. Unticked stalls are released. Changing area moves the manager's sign-in to that area."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAssigning(null)} disabled={assign.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => assign.mutate()} isLoading={assign.isPending} disabled={!!assignProblem || assign.isPending}>
              Save assignment
            </Button>
          </>
        }
      >
        {assignError ? <div className={net.banner}>{assignError}</div> : null}
        <div className={net.formGrid}>
          <Field label="Dark store area" full>
            <Select
              value={assignArea}
              onChange={(v) => {
                setAssignArea(v);
                setAssignIds(v === assigning?.darkStoreId ? assigning.stalls.map((s) => s.id) : []);
              }}
            >
              {areaOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={`Assigned stalls (${assignIds.length} selected)`} hint={assignProblem} full>
            <StallPicker stalls={openIn(assignArea)} managerId={assigning?.id} selected={assignIds} onChange={setAssignIds} />
          </Field>
          <Field label="Note (optional)" full>
            <Input value={assignNote} onChange={(e) => setAssignNote(e.target.value)} maxLength={300} placeholder="e.g. Covering Velachery while Ravi is on leave" />
          </Field>
        </div>
      </Dialog>

      <ConfirmDialog
        open={toggling !== null}
        onOpenChange={(o) => !o && !toggle.isPending && setToggling(null)}
        title={`${toggling?.status === "active" ? "Deactivate" : "Reactivate"} ${toggling?.name ?? ""}?`}
        description={
          toggling?.status === "active"
            ? "They can no longer sign in to the stall app. Their stalls stay assigned and can be handed to another manager."
            : "They can sign in again and record customers at their assigned stalls."
        }
        confirmLabel={toggling?.status === "active" ? "Deactivate" : "Reactivate"}
        tone={toggling?.status === "active" ? "danger" : undefined}
        isLoading={toggle.isPending}
        onConfirm={() => toggling && toggle.mutate(toggling)}
      />

      <ConfirmDialog
        open={resetting !== null}
        onOpenChange={(o) => !o && !reset.isPending && setResetting(null)}
        title={`Reset password for ${resetting?.name ?? ""}?`}
        description="The new password is shown once after saving."
        confirmLabel="Reset password"
        isLoading={reset.isPending}
        confirmDisabled={!!passwordProblem(newPassword)}
        onConfirm={() => reset.mutate()}
      >
        <Field label="New password" error={newPassword ? passwordProblem(newPassword) : undefined}>
          <Input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" maxLength={72} />
        </Field>
      </ConfirmDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && !remove.isPending && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "this manager"}?`}
        description={`Removes the stall-app login${deleting?.stalls.length ? ` and releases ${deleting.stalls.map((s) => s.code).join(", ")}` : ""}. Customer records they entered are kept.`}
        confirmLabel="Delete"
        tone="danger"
        isLoading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </div>
  );
}
