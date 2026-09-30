import { Suspense, useEffect } from "react";
import { Navigate, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { useOpsRealtime } from "@/modules/monitoring/hooks/useOpsRealtime";
import { isAccessMatrix, type AccessMatrices } from "@/constants/accessMatrix";
import { useRolesList } from "@/modules/roles/hooks/useRoles";
import { useAccessMatrixStore } from "@/store/accessMatrixStore";
import { useSessionStore } from "@/store/sessionStore";
import { ROLES, type Role } from "@/types/auth";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { CardSkeleton } from "@/components/ui/Skeleton";
import styles from "./AdminLayout.module.css";

function AccessMatrixSync() {
  const { data } = useRolesList();
  const setMany = useAccessMatrixStore((s) => s.setMany);

  useEffect(() => {
    if (!data) return;
    const next: AccessMatrices = {};
    for (const role of data) {
      if ((ROLES as readonly string[]).includes(role.name) && isAccessMatrix(role.accessMatrix)) {
        next[role.name as Role] = role.accessMatrix;
      }
    }
    setMany(next);
  }, [data, setMany]);

  return null;
}

export function AdminLayout() {
  useOpsRealtime();
  const role = useSessionStore((s) => s.role);
  const { pathname } = useLocation();
  const stallHome =
    role === "Stall Manager" &&
    pathname !== "/stall-home" &&
    pathname !== "/stall-my-records" &&
    pathname !== "/account";

  return (
    <TooltipProvider>
      <ScrollRestoration getKey={(location) => location.pathname} />
      <div className={styles.shell}>
        <Sidebar />
        <div className={styles.main}>
          <Topbar />
          <div className={styles.content}>
            <Suspense fallback={<CardSkeleton />}>
              {stallHome ? <Navigate to="/stall-home" replace /> : <Outlet />}
            </Suspense>
          </div>
        </div>
      </div>
      <AccessMatrixSync />
      <ToastContainer />
    </TooltipProvider>
  );
}
