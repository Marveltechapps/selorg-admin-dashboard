import { useEffect, useRef } from "react";
import { useUiStore } from "@/store/uiStore";
import styles from "./ToastContainer.module.css";

const TOAST_MS = 3200;

export function ToastContainer() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);
  const timers = useRef(new Map<string, number>());

  useEffect(() => {
    const live = new Set(toasts.map((t) => t.id));
    for (const [id, handle] of timers.current) {
      if (live.has(id)) continue;
      window.clearTimeout(handle);
      timers.current.delete(id);
    }
    for (const toast of toasts) {
      if (timers.current.has(toast.id)) continue;
      const handle = window.setTimeout(() => {
        timers.current.delete(toast.id);
        dismissToast(toast.id);
      }, TOAST_MS);
      timers.current.set(toast.id, handle);
    }
  }, [toasts, dismissToast]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const handle of pending.values()) window.clearTimeout(handle);
      pending.clear();
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className={styles.stack} role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={styles.toast} data-tone={t.tone} onClick={() => dismissToast(t.id)}>
          {t.message}
        </div>
      ))}
    </div>
  );
}
