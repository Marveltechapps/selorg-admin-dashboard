import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSocket } from "@/lib/socket";
import { useUiStore } from "@/store/uiStore";
import { inboxApi, type InboxNotification, type InboxPrefs } from "./inboxApi";
import { playNotificationSound } from "./notificationSound";

const toastTimes: number[] = [];

function toneOf(item: InboxNotification): "success" | "error" | "warning" | "info" {
  if (item.priority === "CRITICAL" || item.severity === "CRITICAL" || item.severity === "ERROR") return "error";
  if (item.severity === "SUCCESS") return "success";
  if (item.severity === "WARNING" || item.severity === "ACTION_REQUIRED" || item.priority === "HIGH") return "warning";
  return "info";
}

function shouldToast(item: InboxNotification): boolean {
  if (item.priority === "LOW") return false;
  const now = Date.now();
  while (toastTimes.length > 0) {
    const oldest = toastTimes[0];
    if (oldest === undefined || now - oldest <= 10_000) break;
    toastTimes.shift();
  }
  if (item.priority === "CRITICAL" || item.severity === "CRITICAL") return true;
  if (toastTimes.length >= 3) return false;
  toastTimes.push(now);
  return true;
}

export function useAdminInboxRealtime(): void {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const prefsRef = useRef<InboxPrefs | null>(null);
  const { data: prefs } = useQuery({
    queryKey: ["admin-inbox", "prefs"],
    queryFn: () => inboxApi.preferences(),
    staleTime: 60_000,
  });
  prefsRef.current = prefs ?? null;

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-inbox"] });
    };

    const onCreated = (payload: { notification?: InboxNotification }) => {
      const item = payload?.notification;
      if (!item?.id) return;
      refresh();
      const preference = prefsRef.current;
      const critical = item.priority === "CRITICAL" || item.severity === "CRITICAL";
      if (preference && preference.toast === false && !critical) return;
      if (!shouldToast(item)) return;
      pushToast(item.message ? `${item.title} — ${item.message}` : item.title, toneOf(item));
      const soundOn = preference ? preference.sound : false;
      if (soundOn || (critical && preference?.sound)) {
        const level = critical ? "critical" : item.priority === "HIGH" ? "high" : "normal";
        playNotificationSound(level);
      }
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden && (critical || item.priority === "HIGH")) {
        try {
          new Notification(item.title, { body: item.message, tag: item.id });
        } catch {
          /* browser blocked it */
        }
      }
    };

    socket.on("notification.created", onCreated);
    socket.on("connect", refresh);
    socket.on("realtime:ready", refresh);
    return () => {
      socket.off("notification.created", onCreated);
      socket.off("connect", refresh);
      socket.off("realtime:ready", refresh);
    };
  }, [queryClient, pushToast]);
}
