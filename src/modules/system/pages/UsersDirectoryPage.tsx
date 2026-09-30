import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSystemUsers, useSetUserActive, useCreateAdminUser, useDeleteUser } from "@/modules/system/hooks/useUsers";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AdminUserFormModal } from "@/modules/system/components/AdminUserFormModal";
import type { AdminUserInput } from "@/services/system/usersService";
import { SYSTEM_CONFIGS } from "@/services/workspace/data/system";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { SystemUser } from "@/types/system";
import type { WorkspaceRow } from "@/types/common";
import styles from "./UsersDirectoryPage.module.css";

const CONFIG = SYSTEM_CONFIGS.users;
const TABS = CONFIG?.tabs ?? [];

function matchesTab(user: SystemUser, tab: string): boolean {
  if (tab === "Admin users") return user.accountStatus === "active";
  if (tab === "Invites") return user.accountStatus === "invited";
  if (tab === "Access review") return user.flagged;
  if (tab === "Deactivated") return user.accountStatus === "deactivated";
  return true;
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function UsersDirectoryPage() {
  const { data: users, isLoading, isError, refetch } = useSystemUsers();
  const setActive = useSetUserActive();
  const deleteUser = useDeleteUser();
  const createUser = useCreateAdminUser();
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState(TABS[0] ?? "Admin users");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [view, setView] = useState<ViewMode>("workspace");
  const [newUserOpen, setNewUserOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SystemUser | null>(null);

  const filtered = useMemo(() => (users ?? []).filter((u) => matchesTab(u, tab)), [users, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !users) return <ErrorState message="Couldn't load admin users." onRetry={() => refetch()} />;

  const canEdit = can("users", "edit");
  const selected = filtered.find((u) => u.id === selectedId) ?? filtered[0];
  const userRows: WorkspaceRow[] = filtered.map((u) => [
    `${u.uniqueId ? `${u.uniqueId} · ` : ""}${u.name} · ${u.role}`,
    u.scope,
    u.email,
    u.moduleCount,
    u.sensitiveRights,
    u.lastLogin,
    u.twoFactor,
    u.status,
  ]);

  function toggleActive(user: SystemUser) {
    const activating = user.accountStatus === "deactivated";
    setActive.mutate(
      { id: user.id, active: activating },
      {
        onSuccess: () => pushToast(`${user.name} — ${activating ? "reactivated" : "deactivated"}`, "success"),
        onError: () => pushToast("Couldn't update the account", "error"),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId="users"
        kpis={[
          { value: String(users.length), label: "Admin users" },
          { value: String(users.filter((u) => u.accountStatus === "active").length), label: "Active" },
          { value: String(users.filter((u) => u.accountStatus === "invited").length), label: "Invited" },
          { value: String(users.filter((u) => u.accountStatus === "deactivated").length), label: "Deactivated" },
          { value: String(users.filter((u) => u.flagged).length), label: "Flagged", color: "var(--amber-tx)" },
        ]}
      />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            className={styles.tabChip}
            data-active={t === tab}
            onClick={() => {
              setTab(t);
              setSelectedId(undefined);
            }}
          >
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        <span className={styles.recordCount}>{filtered.length} records</span>
        <ViewToggle view={view} onChange={setView} />
        {canEdit ? (
          <Button variant="primary" size="sm" onClick={() => setNewUserOpen(true)}>
            + New admin user
          </Button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`Nobody in "${tab}"`} />
      ) : view === "list" ? (
        <RecordsListTable
          columns={CONFIG?.columns ?? []}
          rows={userRows}
          onRowClick={(i) => {
            setSelectedId(filtered[i]!.id);
            setView("workspace");
          }}
        />
      ) : (
        <div className={styles.board}>
          <Card className={styles.list}>
            {filtered.map((user) => (
              <button
                key={user.id}
                type="button"
                className={styles.listRow}
                data-selected={user.id === selected?.id}
                onClick={() => setSelectedId(user.id)}
              >
                <span className={styles.avatar}>{initials(user.name)}</span>
                <div className={styles.listBody}>
                  <div className={styles.listName}>{user.name}</div>
                  <div className={styles.publicId}>{user.uniqueId || "—"}</div>
                  <div className={styles.listRole}>{user.role}</div>
                </div>
              </button>
            ))}
          </Card>

          {selected ? (
            <div className={styles.detailCol}>
              <Card className={styles.detailCard}>
                <div className={styles.detailHeader}>
                  <span className={styles.avatarLg}>{initials(selected.name)}</span>
                  <div className={styles.detailHeaderBody}>
                    <div className={styles.detailName}>{selected.name}</div>
                    <div className={styles.publicId}>{selected.uniqueId || "—"}</div>
                    <div className={styles.detailRole}>{selected.role}</div>
                  </div>
                  <Badge label={selected.status.label} tone={selected.status.tone} />
                </div>

                <div className={styles.statsGrid}>
                  <div className={styles.statCell}>
                    <span className={styles.statLabel}>Scope</span>
                    <span className={styles.statValue}>{selected.scope}</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statLabel}>Email</span>
                    <span className={styles.statValue}>{selected.email}</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statLabel}>Modules</span>
                    <span className={styles.statValue}>{selected.moduleCount}</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statLabel}>Sensitive rights</span>
                    <span className={styles.statValue}>{selected.sensitiveRights}</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statLabel}>Last login</span>
                    <span className={styles.statValue}>{selected.lastLogin}</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statLabel}>2FA</span>
                    <span className={styles.statValue}>{selected.twoFactor}</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statLabel}>Status</span>
                    <span className={styles.statValue}>{selected.status.label}</span>
                  </div>
                </div>

                {canEdit ? (
                  <div className={styles.actionsRow}>
                    <Button size="sm" onClick={() => pushToast("Role changes are not connected for this user", "error")}>
                      Edit role
                    </Button>
                    <Button size="sm" onClick={() => pushToast("Scope changes are not connected for this user", "error")}>
                      Change scope
                    </Button>
                    {selected.accountStatus === "invited" ? (
                      <Button size="sm" onClick={() => pushToast("Invite resend is not connected for this user", "error")}>
                        Resend invite
                      </Button>
                    ) : null}
                    <Button size="sm" onClick={() => pushToast("Password reset is not connected for this user", "error")}>
                      Reset password
                    </Button>
                    <Button size="sm" onClick={() => pushToast("2FA enforcement is not connected for this user", "error")}>
                      Force 2FA
                    </Button>
                    {selected.accountStatus !== "invited" ? (
                      <Button
                        size="sm"
                        variant={selected.accountStatus === "deactivated" ? "primary" : "danger"}
                        isLoading={setActive.isPending}
                        onClick={() => toggleActive(selected)}
                      >
                        {selected.accountStatus === "deactivated" ? "Reactivate user" : "Deactivate user"}
                      </Button>
                    ) : null}
                    <Button size="sm" variant="danger" onClick={() => setPendingDelete(selected)}>
                      Delete user
                    </Button>
                    <Button size="sm" onClick={() => pushToast("Access export is not connected for this user", "error")}>
                      Export access list
                    </Button>
                  </div>
                ) : null}
              </Card>

              <Card className={styles.activityCard}>
                <div className={styles.activityTitle}>Recent activity</div>
                <div className={styles.activityList}>
                  <div className={styles.activityMeta}>No activity has been recorded for this user.</div>
                </div>
              </Card>
            </div>
          ) : null}
        </div>
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={`Delete ${pendingDelete?.name ?? "this user"}?`}
        description="This removes their login. A stall assignment on this account is released. This cannot be undone."
        confirmLabel="Delete user"
        tone="danger"
        isLoading={deleteUser.isPending}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteUser.mutate(pendingDelete.id, {
            onSuccess: () => {
              pushToast(`${pendingDelete.name} deleted`, "success");
              setPendingDelete(null);
              setSelectedId(undefined);
            },
            onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't delete this user", "error"),
          });
        }}
      />
      <AdminUserFormModal
        open={newUserOpen}
        onOpenChange={setNewUserOpen}
        isLoading={createUser.isPending}
        onSubmit={(input: AdminUserInput) =>
          new Promise<void>((resolve, reject) => {
            createUser.mutate(input, {
              onSuccess: (u) => {
                pushToast(`${u.name} created. Their user ID and password were emailed to them.`, "success");
                setNewUserOpen(false);
                resolve();
              },
              onError: (e) => {
                const message = (e as Error).message;
                pushToast(message, "error");
                if (message.includes("was created")) {
                  queryClient.invalidateQueries({ queryKey: ["system-users"] });
                  setNewUserOpen(false);
                }
                reject(e);
              },
            });
          })
        }
      />
    </div>
  );
}
