import { useSyncExternalStore } from "react";
import { useUiStore } from "@/store/uiStore";

export type AdminNotice = {
  id: string;
  kind: string;
  title: string;
  body: string;
  href: string;
  ts: number;
  read: boolean;
};

const STORAGE_KEY = "selorg-admin-notices";
const MAX_NOTICES = 40;
const DEDUPE_MS = 8000;

let notices: AdminNotice[] = readStored();
const listeners = new Set<() => void>();

function readStored(): AdminNotice[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as AdminNotice[]) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_NOTICES) : [];
  } catch {
    return [];
  }
}

function commit(next: AdminNotice[]) {
  notices = next.slice(0, MAX_NOTICES);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(notices));
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function pushAdminNotice(input: {
  id?: string;
  kind?: string;
  title: string;
  body?: string;
  href?: string;
  ts?: number;
}): void {
  const title = input.title.trim();
  const body = (input.body || "").trim();
  if (!title) return;
  const ts = input.ts || Date.now();
  const recent = notices.find((notice) => notice.title === title && notice.body === body && ts - notice.ts < DEDUPE_MS);
  if (recent) return;

  commit([
    {
      id: input.id || `${ts}-${Math.random().toString(36).slice(2, 8)}`,
      kind: input.kind || "ops",
      title,
      body,
      href: input.href || "/dashboard",
      ts,
      read: false,
    },
    ...notices,
  ]);

  useUiStore.getState().pushToast(body ? `${title} — ${body}` : title, "info");

  if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
    try {
      new Notification(title, { body, tag: `${title}:${body}` });
    } catch {
      /* browser blocked the notification */
    }
  }
}

export function markAdminNoticesRead(): void {
  if (notices.every((notice) => notice.read)) return;
  commit(notices.map((notice) => ({ ...notice, read: true })));
}

export function clearAdminNotices(): void {
  commit([]);
}

export function useAdminNotices(): AdminNotice[] {
  return useSyncExternalStore(subscribe, () => notices, () => []);
}

export function useAdminUnread(): number {
  return useSyncExternalStore(
    subscribe,
    () => notices.reduce((count, notice) => count + (notice.read ? 0 : 1), 0),
    () => 0,
  );
}
