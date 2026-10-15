import { useEffect, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getSocket } from "@/lib/socket";
import { pushAdminNotice } from "@/modules/notifications/liveNotices";
import { useSessionStore } from "@/store/sessionStore";
import { useUiStore } from "@/store/uiStore";

type Listener = () => void;

let live = false;
const listeners = new Set<Listener>();

function setLive(next: boolean) {
  if (live === next) return;
  live = next;
  listeners.forEach((listener) => listener());
}

export function useOpsConnection(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      listeners.add(onStoreChange);
      return () => listeners.delete(onStoreChange);
    },
    () => live,
    () => false,
  );
}

/** Query prefixes each live scope refreshes. Active screens refetch immediately. */
const SCOPE_QUERIES: Record<string, string[][]> = {
  exceptions: [["monitoring-exceptions"]],
  scanner: [["scanner-live"]],
  catalog: [["product-barcodes"], ["catalog-products"]],
  audit: [["audit-log"]],
  analytics: [["analytics"]],
  users: [["system-users"], ["user-access"]],
  "user-activity": [["user-activity"]],
  roles: [["rbac-roles"]],
  alerts: [["dashboard"], ["notifications"], ["notifications-log"]],
  "stall-network": [["stall-network"], ["container-stalls"], ["stall-managers"]],
  "bulk-delivery": [["bulk-delivery"], ["bulk-orders"], ["bulk-tracking"]],
  "darkstore-floor": [
    ["darkstore-picking-orders"],
    ["darkstore-eligible-pickers"],
    ["darkstore-bags"],
    ["staging-racks"],
    ["staging-racks-report"],
    ["ds-orders"],
    ["ds-order-detail"],
    ["ds-order-kpis"],
    ["ds-pickers"],
    ["ds-assignment-logs"],
  ],
  orders: [
    ["orders"],
    ["dashboard"],
    ["ds-orders"],
    ["ds-order-detail"],
    ["ds-order-kpis"],
    ["ds-assignment-logs"],
    ["ds-pickers"],
    ["riders-live"],
    ["riders-stats"],
    ["riders-unassigned-orders"],
    ["live-orders"],
    ["bulk-delivery"],
    ["bulk-orders"],
    ["darkstore-stores"],
    ["darkstore-users"],
  ],
  darkstore: [
    ["ds-orders"],
    ["ds-order-detail"],
    ["ds-order-kpis"],
    ["ds-assignment-logs"],
    ["ds-pickers"],
    ["darkstore-picking-orders"],
    ["darkstore-bags"],
    ["staging-racks"],
    ["staging-racks-report"],
    ["darkstore-stores"],
    ["darkstore-users"],
    ["ds-inventory"],
    ["ds-inventory-all"],
    ["ds-inventory-all-counts"],
    ["ds-wd-transfer-requests"],
    ["wd-transfer-requests"],
    ["wd-transfer-logs"],
    ["store-audits"],
  ],
  inventory: [
    ["ds-inventory"],
    ["ds-inventory-all"],
    ["ds-inventory-all-counts"],
    ["wh-inventory"],
    ["warehouse-inventory"],
    ["warehouse-zones"],
    ["stock-transfers"],
    ["catalog-products"],
    ["darkstore-stores"],
    ["store-audits"],
    ["warehouse-audits"],
  ],
  warehouse: [
    ["warehouse-zones"],
    ["wh-inventory"],
    ["warehouse-inventory"],
    ["warehouses-list"],
    ["warehouses-for-select"],
    ["warehouse-options"],
    ["warehouse-users"],
    ["warehouse-audits"],
    ["goods-receipts"],
    ["warehouse-grns"],
    ["stock-transfers"],
    ["warehouse-transfers"],
    ["wd-transfer-requests"],
    ["warehouse-putaway-tasks"],
  ],
  finance: [["finance-payments"], ["finance-summary"], ["finance-refunds"], ["finance-refunds-summary"]],
  zones: [["zones"], ["cities"]],
  workforce: [
    ["approvals"],
    ["approvals-docs"],
    ["action-logs"],
    ["workforce-directory"],
    ["workforce-directory-detail"],
    ["workforce-rider-history"],
    ["workforce-picker-activity"],
    ["riders-directory"],
  ],
  shifts: [["workforce-shifts"], ["picker-slots"], ["workforce-roster"], ["roster-available-pickers"]],
  support: [["support-tickets"], ["worker-chats"]],
  earnings: [["workforce-earnings"], ["workforce-payroll"], ["earning-rules"], ["workforce-rider-history"], ["workforce-picker-activity"]],
  riders: [["riders-live"], ["riders-directory"], ["riders-stats"], ["riders-unassigned-orders"], ["riders-performance"], ["live-orders"], ["orders"], ["ds-orders"], ["ds-order-detail"], ["darkstore-stores"]],
};

function queriesFor(scope: string | undefined): string[][] {
  if (!scope || scope === "all") {
    return [...new Map(Object.values(SCOPE_QUERIES).flat().map((key) => [key.join("\0"), key])).values()];
  }
  return SCOPE_QUERIES[scope] ?? [];
}

/**
 * Keeps every open dashboard screen in step with the server. An `ops:update`
 * socket event refetches the queries for that area immediately.
 */
export function useOpsRealtime(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onConnect = () => setLive(true);
    const onDisconnect = () => setLive(false);
    const onUpdate = (payload: { scope?: string; event?: string; ownerId?: string; byId?: string; by?: string; order?: string }) => {
      const scope = payload?.scope;
      const me = useSessionStore.getState().user?.id;
      if (scope === "exceptions" && payload.event === "assigned" && me && payload.ownerId === me && payload.byId !== me) {
        useUiStore.getState().pushToast(`${payload.by ?? "An admin"} assigned you the exception on ${payload.order ?? "an order"}`, "info");
      }
      for (const queryKey of queriesFor(scope)) {
        void queryClient.invalidateQueries({ queryKey });
      }
    };

    const onNotice = (payload: { id?: string; kind?: string; title?: string; body?: string; href?: string; ts?: number }) => {
      if (!payload?.title) return;
      pushAdminNotice({ ...payload, title: payload.title });
      if (payload.kind === "order" || payload.kind === "picker") {
        for (const queryKey of [["orders"], ["live-orders"], ["bulk-delivery"], ["bulk-orders"], ["ds-orders"], ["ds-order-kpis"], ["ds-order-detail"], ["dashboard"], ["darkstore-stores"]] as string[][]) {
          void queryClient.invalidateQueries({ queryKey });
        }
      }
      if (payload.kind === "support") {
        for (const queryKey of queriesFor("support")) {
          void queryClient.invalidateQueries({ queryKey });
        }
      }
      if (payload.kind === "rider" || payload.kind === "picker") {
        void queryClient.invalidateQueries({ queryKey: ["darkstore-stores"] });
        void queryClient.invalidateQueries({ queryKey: ["darkstore-users"] });
        void queryClient.invalidateQueries({ queryKey: ["riders-live"] });
        void queryClient.invalidateQueries({ queryKey: ["riders-stats"] });
        void queryClient.invalidateQueries({ queryKey: ["live-orders"] });
        for (const queryKey of queriesFor("workforce")) {
          void queryClient.invalidateQueries({ queryKey });
        }
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("realtime:ready", onConnect);
    const onRiderLocation = () => {
      void queryClient.invalidateQueries({ queryKey: ["bulk-tracking"] });
    };

    socket.on("ops:update", onUpdate);
    socket.on("admin:notice", onNotice);
    socket.on("rider:location", onRiderLocation);
    setLive(socket.connected);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("realtime:ready", onConnect);
      socket.off("ops:update", onUpdate);
      socket.off("admin:notice", onNotice);
      socket.off("rider:location", onRiderLocation);
    };
  }, [queryClient]);
}
