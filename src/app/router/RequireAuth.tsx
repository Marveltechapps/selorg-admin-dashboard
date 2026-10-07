import { useEffect, useRef } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSessionStore } from "@/store/sessionStore";

const FOCUS_REFRESH_MS = 30_000;

export function RequireAuth() {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  const isSessionValid = useSessionStore((s) => s.isSessionValid);
  const logout = useSessionStore((s) => s.logout);
  const refresh = useSessionStore((s) => s.refresh);
  const location = useLocation();
  const refreshed = useRef(false);

  const valid = isSessionValid();

  useEffect(() => {
    if (isAuthenticated && !valid) {
      logout();
    }
  }, [isAuthenticated, valid, logout]);

  // Re-read role, permissions and location scope from the server once per app load. The session
  // is persisted in localStorage, so without this a user could edit their stored role or scope
  // and be shown navigation they are not entitled to. (The API refuses them either way; this
  // keeps the UI honest.)
  useEffect(() => {
    if (isAuthenticated && valid && !refreshed.current) {
      refreshed.current = true;
      void refresh();
    }
  }, [isAuthenticated, valid, refresh]);

  // Role edits by a Super Admin should reach an open tab without a reload: re-read grants when
  // the user comes back to the tab, at most once per FOCUS_REFRESH_MS.
  useEffect(() => {
    if (!isAuthenticated || !valid) return;
    let last = Date.now();
    const onFocus = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < FOCUS_REFRESH_MS) return;
      last = Date.now();
      void refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [isAuthenticated, valid, refresh]);

  if (!isAuthenticated || !valid) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
