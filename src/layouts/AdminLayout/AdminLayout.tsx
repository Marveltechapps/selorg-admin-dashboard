import { Suspense } from "react";
import { Navigate, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { useOpsRealtime } from "@/modules/monitoring/hooks/useOpsRealtime";
import { useSessionStore } from "@/store/sessionStore";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { CardSkeleton } from "@/components/ui/Skeleton";
import styles from "./AdminLayout.module.css";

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
      <ToastContainer />
    </TooltipProvider>
  );
}
