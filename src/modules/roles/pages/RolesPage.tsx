import { useState } from "react";
import { ROLES } from "@/types/auth";
import type { Role } from "@/types/auth";
import { PERM_MODULES, PERM_COLS, PERM_GRID, ROLE_SCOPE, PERM_TOTAL, grantedCount } from "@/constants/permissionMatrix";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { useRolesList, useRolesKpis } from "@/modules/roles/hooks/useRoles";
import { roleToRow } from "@/services/roles/rolesService";
import type { WorkspaceRow } from "@/types/common";
import styles from "./RolesPage.module.css";

const FLOW = ["Role defined", "Modules selected", "Permissions set", "Reviewed", "Published", "Audited"].map(
  (label) => ({ label, actor: "" })
);

const ROLE_LIST_COLUMNS = ["Role", "Scope", "Users", "Modules", "Sensitive rights", "2FA", "Updated", "Status"];

const FALLBACK_ROWS: WorkspaceRow[] = [
  ["Super Admin", "Global", "2", "26", "All rights", "Required", "01 Aug", { label: "System", tone: "blue" }],
  ["Operations Admin", "Global", "4", "14", "Approve, Assign", "Required", "12 Aug", { label: "Active", tone: "green" }],
  ["Warehouse Manager", "WH-01", "3", "8", "Approve", "Required", "12 Aug", { label: "Active", tone: "green" }],
  ["Dark Store Manager", "Assigned store", "18", "9", "Assign", "Required", "18 Aug", { label: "Active", tone: "green" }],
  ["Rider Manager", "All hubs", "2", "5", "Assign", "Optional", "20 Aug", { label: "Review", tone: "amber" }],
  ["Customer Support", "Global", "8", "6", "Refund (≤ ₹500)", "Required", "22 Aug", { label: "Active", tone: "green" }],
  ["Finance Admin", "Global", "3", "6", "Refund, Export", "Required", "22 Aug", { label: "Active", tone: "green" }],
  ["Catalog Manager", "Global", "1", "4", "Approve", "Optional", "24 Aug", { label: "Review", tone: "amber" }],
];

export function RolesPage() {
  const [role, setRole] = useState<Role>(ROLES[0]);
  const [view, setView] = useState<ViewMode>("workspace");
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: apiRoles } = useRolesList();
  const { data: kpis } = useRolesKpis();

  const grid = PERM_GRID[role];
  const granted = grantedCount(role);
  const canEdit = can("roles", "edit");

  // Use real API data if available, otherwise show fallback seed rows
  const listRows: WorkspaceRow[] =
    apiRoles && apiRoles.length > 0 ? apiRoles.map(roleToRow) : FALLBACK_ROWS;

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="roles" flow={FLOW} />

      <KpiStrip
        moduleId="roles"
        kpis={[
          { value: kpis ? String(kpis.total) : "8", label: "Roles" },
          { value: "26", label: "Modules" },
          { value: kpis ? String(kpis.withRefundRights) : "3", label: "With refund rights" },
          { value: kpis ? String(kpis.withApproveRights) : "5", label: "With approve rights" },
          { value: kpis ? String(kpis.changesLast30d) : "17", label: "Permission changes 30d" },
          { value: kpis ? String(kpis.underReview) : "2", label: "Roles under review", color: "var(--amber-tx)" },
        ]}
      />

      <div className={styles.headerRow}>
        <ViewToggle view={view} onChange={setView} />
      </div>

      {view === "list" ? (
        <RecordsListTable
          columns={ROLE_LIST_COLUMNS}
          rows={listRows}
          onRowClick={(i) => {
            const rowName = listRows[i]?.[0];
            const r = ROLES.find((x) => x === rowName);
            if (r) setRole(r);
            setView("workspace");
          }}
        />
      ) : (
      <div className={styles.board}>
        <Card className={styles.rolesCard}>
          <div className={styles.rolesTitle}>Roles</div>
          <div className={styles.rolesList}>
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                className={styles.roleItem}
                data-active={r === role}
                onClick={() => setRole(r)}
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
              <div className={styles.matrixScope}>{ROLE_SCOPE[role]}</div>
            </div>
            <div className={styles.matrixHeaderRight}>
              <div className={styles.matrixGranted}>
                {granted} / {PERM_TOTAL} granted
              </div>
              {canEdit ? (
                <button type="button" className={styles.editBtn} onClick={() => pushToast(`Edit role — ${role}`, "info")}>
                  Edit role
                </button>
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
                            disabled={!canEdit}
                            onClick={() => pushToast(`Edit permissions — ${role} · ${m} · ${c}`, "info")}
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
      )}
    </div>
  );
}
