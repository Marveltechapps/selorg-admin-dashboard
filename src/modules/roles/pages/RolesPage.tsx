import { useState, type FormEvent, type MouseEvent } from "react";
import { ROLES } from "@/types/auth";
import type { Role } from "@/types/auth";
import { isAccessMatrix } from "@/constants/accessMatrix";
import { PERM_MODULES, PERM_COLS, PERM_GRID, ROLE_SCOPE, PERM_TOTAL } from "@/constants/permissionMatrix";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { useAccessMatrixStore } from "@/store/accessMatrixStore";
import { useCreateRole, useRolesKpis, useRolesList, useSaveRoleMatrix } from "@/modules/roles/hooks/useRoles";
import type { ApiRole } from "@/services/roles";
import styles from "./RolesPage.module.css";

const BLANK_MATRIX = PERM_MODULES.map(() => "0".repeat(PERM_COLS.length));

const SCOPE_LABEL: Record<string, string> = {
  global: "Global — all locations",
  zone: "Zone scope",
  store: "Store scope",
};

function isBuiltInRole(name: string): name is Role {
  return (ROLES as readonly string[]).includes(name);
}

function countGranted(rows: string[]): number {
  return rows.join("").split("1").length - 1;
}

function toggleCell(rows: string[], moduleIndex: number, actionIndex: number): string[] {
  return rows.map((row, index) => {
    if (index !== moduleIndex) return row;
    const cells = row.split("");
    cells[actionIndex] = cells[actionIndex] === "1" ? "0" : "1";
    return cells.join("");
  });
}

export function RolesPage() {
  const [role, setRole] = useState<string>(ROLES[0]);
  const [draft, setDraft] = useState<string[] | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createdRoles, setCreatedRoles] = useState<ApiRole[]>([]);
  const [localMatrices, setLocalMatrices] = useState<Record<string, string[]>>({});
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const storedMatrix = useAccessMatrixStore((s) => (isBuiltInRole(role) ? s.byRole[role] : undefined));
  const storedByRole = useAccessMatrixStore((s) => s.byRole);
  const saveMatrix = useSaveRoleMatrix();
  const { data: apiRoles } = useRolesList();

  const { data: kpis } = useRolesKpis();

  const rolesByName = new Map<string, ApiRole>();
  for (const item of apiRoles ?? []) rolesByName.set(item.name, item);
  for (const item of createdRoles) {
    if (!rolesByName.has(item.name)) rolesByName.set(item.name, item);
  }
  const roleNames = [...ROLES, ...[...rolesByName.keys()].filter((name) => !isBuiltInRole(name))];
  const apiMatrix = rolesByName.get(role)?.accessMatrix;
  const published = isBuiltInRole(role)
    ? (storedMatrix ?? PERM_GRID[role])
    : (localMatrices[role] ?? (isAccessMatrix(apiMatrix) ? apiMatrix : BLANK_MATRIX));
  const scopeLabel = isBuiltInRole(role)
    ? ROLE_SCOPE[role]
    : SCOPE_LABEL[rolesByName.get(role)?.accessScope ?? ""] ?? rolesByName.get(role)?.description ?? "Custom role";

  const grid = draft ?? published;
  const granted = countGranted(grid);
  const dirty = draft !== null && draft.join() !== published.join();
  const canEdit = can("roles", "edit");

  function selectRole(next: string) {
    setRole(next);
    setDraft(null);
  }

  function matrixFor(name: string): string[] {
    if (name === role) return grid;
    if (isBuiltInRole(name)) return storedByRole[name] ?? PERM_GRID[name];
    const matrix = rolesByName.get(name)?.accessMatrix;
    return isAccessMatrix(matrix) ? matrix : BLANK_MATRIX;
  }

  async function save() {
    if (!draft) return;
    try {
      await saveMatrix.mutateAsync({ name: role, accessMatrix: draft });
      if (!isBuiltInRole(role)) setLocalMatrices((current) => ({ ...current, [role]: draft }));
      setDraft(null);
      pushToast(`${role} access saved. Navigation and actions now follow this grid.`, "success");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save this role";
      pushToast(message, "error");
    }
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId="roles"
        kpis={[
          { value: kpis ? String(kpis.total) : "—", label: "Roles" },
          { value: kpis ? String(kpis.withRefundRights) : "—", label: "With refund rights" },
          { value: kpis ? String(kpis.withApproveRights) : "—", label: "With approve rights" },
          { value: kpis ? String(kpis.changesLast30d) : "—", label: "Permission changes 30d" },
          { value: kpis ? String(kpis.underReview) : "—", label: "Roles under review", color: "var(--amber-tx)" },
        ]}
      />

      <div className={styles.board}>
        <Card className={styles.rolesCard}>
          <div className={styles.rolesHead}>
            <div className={styles.rolesTitle}>Roles</div>
            {canEdit ? (
              <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
                Create role
              </Button>
            ) : null}
          </div>
          <div className={styles.rolesList}>
            {roleNames.map((r) => (
              <button
                key={r}
                type="button"
                className={styles.roleItem}
                data-active={r === role}
                onClick={() => selectRole(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </Card>

        <Card className={styles.matrixCard}>
          <div className={styles.matrixHeader}>
            <div>
              <div className={styles.matrixRole}>{role}</div>
              <div className={styles.matrixScope}>{scopeLabel}</div>
            </div>
            <div className={styles.matrixHeaderRight}>
              <div className={styles.matrixGranted}>
                {granted} / {PERM_TOTAL} granted
              </div>
              {canEdit && dirty ? (
                <>
                  <span className={styles.unsaved}>Unsaved</span>
                  <Button size="sm" onClick={() => setDraft(null)} disabled={saveMatrix.isPending}>
                    Discard
                  </Button>
                  <Button variant="primary" size="sm" isLoading={saveMatrix.isPending} onClick={() => void save()}>
                    Save
                  </Button>
                </>
              ) : null}
            </div>
          </div>

          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.moduleHeadCell}>Module</th>
                  {PERM_COLS.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERM_MODULES.map((m, i) => (
                  <tr key={m}>
                    <td className={styles.moduleCell}>{m}</td>
                    {PERM_COLS.map((c, j) => {
                      const on = grid[i]?.[j] === "1";
                      return (
                        <td key={c} className={styles.permCell}>
                          <button
                            type="button"
                            className={styles.permMark}
                            data-on={on}
                            aria-pressed={on}
                            disabled={!canEdit || saveMatrix.isPending}
                            onClick={() => {
                              if (!canEdit) return;
                              setDraft(toggleCell(grid, i, j));
                            }}
                          >
                            {on ? "✓" : "–"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <CreateRoleDialog
        open={createOpen}
        existingNames={roleNames}
        sourceNames={roleNames}
        matrixFor={matrixFor}
        onOpenChange={setCreateOpen}
        onCreated={(created) => {
          setCreatedRoles((current) => [...current.filter((item) => item.name !== created.name), created]);
          if (isAccessMatrix(created.accessMatrix)) {
            setLocalMatrices((current) => ({ ...current, [created.name]: created.accessMatrix as string[] }));
          }
          selectRole(created.name);
          pushToast(`${created.name} created. Set its permissions on the grid, then save.`, "success");
        }}
      />
    </div>
  );
}

function CreateRoleDialog({
  open,
  existingNames,
  sourceNames,
  matrixFor,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  existingNames: string[];
  sourceNames: string[];
  matrixFor: (name: string) => string[];
  onOpenChange: (open: boolean) => void;
  onCreated: (role: ApiRole) => void;
}) {
  const createRole = useCreateRole();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [accessScope, setAccessScope] = useState<"global" | "zone" | "store">("global");
  const [copyFrom, setCopyFrom] = useState("");
  const [error, setError] = useState("");

  function reset() {
    setName("");
    setDescription("");
    setAccessScope("global");
    setCopyFrom("");
    setError("");
  }

  async function submit(event?: FormEvent | MouseEvent) {
    event?.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Role name is required");
      return;
    }
    if (existingNames.some((existing) => existing.toLowerCase() === trimmed.toLowerCase())) {
      setError("A role with this name already exists");
      return;
    }
    setError("");
    try {
      const created = await createRole.mutateAsync({
        name: trimmed,
        description: description.trim() || undefined,
        roleType: "custom",
        permissions: ["console.access"],
        accessScope,
        accessMatrix: copyFrom ? matrixFor(copyFrom) : BLANK_MATRIX,
      });
      reset();
      onOpenChange(false);
      onCreated({ ...created, name: created.name || trimmed, accessScope: created.accessScope ?? accessScope, accessMatrix: created.accessMatrix ?? (copyFrom ? matrixFor(copyFrom) : BLANK_MATRIX) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create this role");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
      title="Create role"
      description="Adds a custom role to Roles & Permissions. Permissions start blank unless you copy another role."
      footer={
        <div className={styles.dialogActions}>
          <Button size="sm" onClick={() => onOpenChange(false)} disabled={createRole.isPending}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" isLoading={createRole.isPending} onClick={(event) => void submit(event)}>
            Create role
          </Button>
        </div>
      }
    >
      <form className={styles.form} onSubmit={(event) => void submit(event)}>
        {error ? <div className={styles.formError}>{error}</div> : null}
        <div>
          <FieldLabel>Role name *</FieldLabel>
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Shift Lead" autoFocus />
        </div>
        <div>
          <FieldLabel>Description</FieldLabel>
          <Input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What this role is for" />
        </div>
        <label className={styles.field}>
          <FieldLabel>Access scope</FieldLabel>
          <select className={styles.select} value={accessScope} onChange={(event) => setAccessScope(event.target.value as "global" | "zone" | "store")}>
            <option value="global">Global</option>
            <option value="zone">Zone</option>
            <option value="store">Store</option>
          </select>
        </label>
        <label className={styles.field}>
          <FieldLabel>Copy permissions from</FieldLabel>
          <select className={styles.select} value={copyFrom} onChange={(event) => setCopyFrom(event.target.value)}>
            <option value="">Blank grid</option>
            {sourceNames.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </label>
      </form>
    </Dialog>
  );
}
