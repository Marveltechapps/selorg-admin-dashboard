import { useEffect, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getSocket } from "@/lib/socket";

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

/**
 * Keeps Exception Centre, Scanner Operations, and Alerts in step with the
 * server. Socket events refresh immediately; each query also polls so a
 * dropped connection does not freeze the board.
 */
export function useOpsRealtime(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onConnect = () => setLive(true);
    const onDisconnect = () => setLive(false);
    const onUpdate = (payload: { scope?: string }) => {
      const scope = payload?.scope;
      if (!scope || scope === "exceptions" || scope === "all") {
        void queryClient.invalidateQueries({ queryKey: ["monitoring-exceptions"] });
      }
      if (!scope || scope === "scanner" || scope === "all") {
        void queryClient.invalidateQueries({ queryKey: ["scanner-live"] });
      }
      if (!scope || scope === "alerts" || scope === "all") {
        void queryClient.invalidateQueries({ queryKey: ["dashboard", "live-alerts"] });
        void queryClient.invalidateQueries({ queryKey: ["notifications"] });
        void queryClient.invalidateQueries({ queryKey: ["notifications-log"] });
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("realtime:ready", onConnect);
    socket.on("ops:update", onUpdate);
    setLive(socket.connected);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("realtime:ready", onConnect);
      socket.off("ops:update", onUpdate);
    };
  }, [queryClient]);
}
