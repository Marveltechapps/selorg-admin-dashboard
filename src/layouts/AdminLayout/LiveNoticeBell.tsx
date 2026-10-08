import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/ui/Icon";
import { ICONS } from "@/constants/icons";
import { inboxApi, type InboxNotification } from "@/modules/notifications/inboxApi";
import { unlockNotificationSound } from "@/modules/notifications/notificationSound";
import styles from "./Topbar.module.css";

function whenLabel(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  const minutes = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function itemTitle(item: InboxNotification): string {
  const number = typeof item.metadata?.orderNumber === "string" ? item.metadata.orderNumber : "";
  if (number && !item.title.includes(number)) return `${item.title} · ${number}`;
  return item.title;
}

function severityClass(item: InboxNotification): string {
  if (item.priority === "CRITICAL" || item.severity === "CRITICAL" || item.severity === "ERROR") return styles.sevCritical || "";
  if (item.severity === "WARNING" || item.severity === "ACTION_REQUIRED" || item.priority === "HIGH") return styles.sevHigh || "";
  if (item.severity === "SUCCESS") return styles.sevSuccess || "";
  return styles.sevInfo || "";
}

export function LiveNoticeBell() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const list = useQuery({
    queryKey: ["admin-inbox", "latest"],
    queryFn: () => inboxApi.list({ limit: 8, page: 1 }),
    refetchInterval: 30_000,
  });
  const unread = useQuery({
    queryKey: ["admin-inbox", "count"],
    queryFn: () => inboxApi.unreadCount(),
    refetchInterval: 30_000,
  });
  const markRead = useMutation({
    mutationFn: (id: string) => inboxApi.markRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-inbox"] });
    },
  });

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  const items = list.data?.items ?? [];
  const count = unread.data?.count ?? 0;

  return (
    <div className={styles.noticeWrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.iconBtn}
        title="Notifications"
        aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value);
          unlockNotificationSound();
          if (typeof Notification !== "undefined" && Notification.permission === "default") {
            void Notification.requestPermission();
          }
        }}
      >
        <Icon paths={ICONS.bell as string[]} size={16} />
        {count > 0 ? <span className={styles.bellBadge}>{count > 9 ? "9+" : count}</span> : null}
      </button>

      {open ? (
        <div className={styles.noticePanel} role="dialog" aria-label="Notifications">
          <div className={styles.noticeHead}>
            <strong>Notifications</strong>
            {count > 0 ? (
              <button
                type="button"
                className={styles.noticeClear}
                onClick={() => {
                  void inboxApi.markAllRead().then(() => queryClient.invalidateQueries({ queryKey: ["admin-inbox"] }));
                }}
              >
                Mark all read
              </button>
            ) : null}
          </div>
          {list.isError ? (
            <p className={styles.noticeEmpty}>Couldn't load notifications.</p>
          ) : items.length === 0 ? (
            <p className={styles.noticeEmpty}>No notifications yet. New orders, payments, and operational alerts show up here.</p>
          ) : (
            <ul className={styles.noticeList}>
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={styles.noticeItem}
                    data-unread={!item.isRead}
                    onClick={() => {
                      setOpen(false);
                      if (!item.isRead) markRead.mutate(item.id);
                      if (item.actionUrl) navigate(item.actionUrl);
                    }}
                  >
                    <span className={styles.noticeTitleRow}>
                      <span className={`${styles.sevDot} ${severityClass(item)}`} />
                      <span className={styles.noticeTitle}>{itemTitle(item)}</span>
                    </span>
                    {item.message ? <span className={styles.noticeBody}>{item.message}</span> : null}
                    <span className={styles.noticeMeta}>
                      <span>{item.category}</span>
                      <span>{whenLabel(item.createdAt)}</span>
                    </span>
                    {item.requiresAction && item.actionUrl ? <span className={styles.noticeAction}>View</span> : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className={styles.noticeAll}
            onClick={() => {
              setOpen(false);
              navigate("/notification-center");
            }}
          >
            Notification centre
          </button>
        </div>
      ) : null}
    </div>
  );
}
