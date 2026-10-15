import { Suspense } from "react";
import { Outlet, ScrollRestoration } from "react-router-dom";
import { useOpsRealtime } from "@/modules/monitoring/hooks/useOpsRealtime";
import { useAdminInboxRealtime } from "@/modules/notifications/useAdminInbox";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { CardSkeleton } from "@/components/ui/Skeleton";
import styles from "./AdminLayout.module.css";

export function AdminLayout() {
  useOpsRealtime();
  useAdminInboxRealtime();

  return (
    <TooltipProvider>
      <ScrollRestoration getKey={(location) => location.pathname} />
      <div className={styles.shell}>
        <Sidebar />
        <div className={styles.main}>
          <Topbar />
          <div className={styles.content}>
            <Suspense fallback={<CardSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
        </div>
      </div>
      <ToastContainer />
    </TooltipProvider>
  );
}
