import { Fragment, useMemo, useState } from "react";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { useRbacCatalog, useRbacRoles, useResetRole, useSaveRolePermissions } from "@/modules/roles/hooks/useRoles";
import { expandGrants, sameGrants, toggleGrant } from "@/modules/roles/grants";
import type { RbacModule, RbacRole } from "@/services/roles";
import styles from "./RolesPage.module.css";

const SCOPE_LABEL: Record<RbacRole["scope"], string> = {
  global: "Global — all locations",
  warehouse: "Assigned warehouse only",
  darkstore: "Assigned dark store only",
  stall: "Own stall only",
};

function groupModules(modules: readonly RbacModule[]): [string, RbacModule[]][] {
  const groups = new Map<string, RbacModule[]>();
  for (const m of modules) {
    const list = groups.get(m.group) ?? [];
    list.push(m);
    groups.set(m.group, list);
  }
  return [...groups.entries()];
}

export function RolesPage() {
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const catalog = useRbacCatalog();
  const roles = useRbacRoles();
  const save = useSaveRolePermissions();
  const reset = useResetRole();

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<Set<string> | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const modules = catalog.data?.modules ?? [];
  const actions = catalog.data?.actions ?? [];
  const roleList = roles.data ?? [];
  const role = roleList.find((r) => r.key === selectedKey) ?? roleList[0];
  const grouped = useMemo(() => groupModules(modules), [modules]);

  const published = useMemo(
    () => (role ? expandGrants(role.permissions, modules) : new Set<string>()),
    [role, modules]
  );
  const grid = draft ?? published;
  const totalCells = modules.reduce((n, m) => n + m.actions.length, 0);
  const dirty = draft !== null && !sameGrants(draft, published);
  const canEdit = Boolean(role?.editable) && can("roles", "edit");
  const busy = save.isPending || reset.isPending;

  const kpis = useMemo(() => {
    const withAction = (action: string) =>
      roleList.filter((r) => r.permissions.includes("*") || r.permissions.some((p) => p.endsWith(`.${action}`) || p.endsWith(".*"))).length;
    return {
      total: roleList.length,
      users: roleList.reduce((n, r) => n + r.userCount, 0),
      refund: withAction("refund"),
      approve: withAction("approve"),
      customised: roleList.filter((r) => r.editable && !sameGrants(new Set(r.permissions), new Set(r.defaults))).length,
    };
  }, [roleList]);

  function selectRole(key: string) {
    setSelectedKey(key);
    setDraft(null);
  }

  async function onSave() {
    if (!role || !draft) return;
    try {
      await save.mutateAsync({ key: role.key, permissions: [...draft].sort() });
      setDraft(null);
      pushToast(`${role.name} permissions saved. Sidebar, pages and API access now follow them.`, "success");
    } catch (error) {
      pushToast(error instanceof Error ? error.message : "Could not save this role", "error");
    }
  }

  async function onReset() {
    if (!role) return;
    try {
      await reset.mutateAsync(role.key);
      setDraft(null);
      setResetOpen(false);
      pushToast(`${role.name} reset to its default permissions.`, "success");
    } catch (error) {
      pushToast(error instanceof Error ? error.message : "Could not reset this role", "error");
    }
  }

  if (catalog.isLoading || roles.isLoading) return <CardSkeleton />;
  if (catalog.error || roles.error || !role) {
    const err = (catalog.error ?? roles.error) as Error | null;
    return <EmptyState title="Roles could not be loaded" description={err?.message ?? "No roles were returned by the server."} />;
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId="roles"
        kpis={[
          { value: String(kpis.total), label: "Roles" },
          { value: String(kpis.users), label: "Users assigned" },
          { value: String(kpis.refund), label: "With refund rights" },
          { value: String(kpis.approve), label: "With approve rights" },
          { value: String(kpis.customised), label: "Changed from defaults", color: "var(--amber-tx)" },
        ]}
      />

      <div className={styles.board}>
        <Card className={styles.rolesCard}>
          <div className={styles.rolesHead}>
            <div className={styles.rolesTitle}>Roles</div>
          </div>
          <div className={styles.rolesList}>
            {roleList.map((r) => (
              <button
                key={r.key}
                type="button"
                className={styles.roleItem}
                data-active={r.key === role.key}
                onClick={() => selectRole(r.key)}
              >
                {r.name}
                <span className={styles.roleMeta}>
                  {r.userCount} user{r.userCount === 1 ? "" : "s"}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <Card className={styles.matrixCard}>
          <div className={styles.matrixHeader}>
            <div>
              <div className={styles.matrixRole}>{role.name}</div>
              <div className={styles.matrixScope}>
                {SCOPE_LABEL[role.scope]} · {role.description}
              </div>
            </div>
            <div className={styles.matrixHeaderRight}>
              <div className={styles.matrixGranted}>
                {role.permissions.includes("*") ? totalCells : grid.size} / {totalCells} granted
              </div>
              {canEdit && dirty ? (
                <>
                  <span className={styles.unsaved}>Unsaved</span>
                  <Button size="sm" onClick={() => setDraft(null)} disabled={busy}>
                    Discard
                  </Button>
                  <Button variant="primary" size="sm" isLoading={save.isPending} onClick={() => void onSave()}>
                    Save
                  </Button>
                </>
              ) : null}
              {canEdit && !dirty ? (
                <Button size="sm" onClick={() => setResetOpen(true)} disabled={busy}>
                  Reset to defaults
                </Button>
              ) : null}
            </div>
          </div>
          {!role.editable ? (
            <div className={styles.notice}>Super Admin always has full access to every module and cannot be restricted.</div>
          ) : null}

          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.moduleHeadCell}>Module</th>
                  {actions.map((a) => (
                    <th key={a}>{a}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grouped.map(([group, list]) => (
                  <Fragment key={group}>
                    <tr className={styles.groupRow}>
                      <td colSpan={actions.length + 1}>{group}</td>
                    </tr>
                    {list.map((m) => (
                      <tr key={m.id}>
                        <td className={styles.moduleCell}>{m.label}</td>
                        {actions.map((a) => {
                          if (!m.actions.includes(a)) {
                            return (
                              <td key={a} className={styles.naCell}>
                                ·
                              </td>
                            );
                          }
                          const on = grid.has(`${m.id}.${a}`);
                          return (
                            <td key={a} className={styles.permCell}>
                              <button
                                type="button"
                                className={styles.permMark}
                                data-on={on}
                                aria-pressed={on}
                                aria-label={`${m.label} ${a}`}
                                disabled={!canEdit || busy}
                                onClick={() => setDraft(toggleGrant(grid, m, a))}
                              >
                                {on ? "✓" : "–"}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title={`Reset ${role.name}?`}
        description="Replaces this role's permissions with the shipped defaults. Every user with this role is affected on their next request."
        confirmLabel="Reset"
        tone="danger"
        isLoading={reset.isPending}
        onConfirm={() => void onReset()}
      />
    </div>
  );
}
