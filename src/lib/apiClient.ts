import { pageInfoFromBody, type PageInfo } from "@/lib/pageInfo";

/**
 * API origin. Production builds fail in Vite when this is missing (see vite.config.ts).
 * The session cookie is SameSite=Strict and host-only, so a page on localhost cannot
 * call https://api.selorg.com directly: the browser drops the cookie and every
 * authenticated request returns "Access token required".
 *
 * In dev, calls stay on this origin. Vite proxies `/api` and `/socket.io` to
 * VITE_API_URL, and the browser stores the session cookie for the dashboard.
 */
export function apiOrigin(): string {
  if (import.meta.env.DEV) {
    if (typeof window !== "undefined" && window.location?.origin) {
      return window.location.origin;
    }
    return "http://localhost:5173";
  }
  const configured =
    (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ||
    (import.meta.env["VITE_API_URL"] as string | undefined);
  if (configured) return configured.replace(/\/$/, "");
  throw new Error("VITE_API_URL is required in production.");
}

const API_BASE = apiOrigin();
const SESSION_KEY = "selorg-admin-session";
/** Why the last session ended (role changed, account deactivated, expired), shown once on the login page. */
export const AUTH_NOTICE_KEY = "selorg-auth-notice";

function authHeaders(): Record<string, string> {
  return { "Content-Type": "application/json" };
}

async function handleResponse<T>(res: Response, isAuthEndpoint = false): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // On the login endpoint itself, always surface the real server message so the
    // UI can show "Invalid credentials" rather than a generic redirect message.
    if (res.status === 401 && !isAuthEndpoint) {
      // Expired or revoked token: drop the persisted session, or the console would boot
      // back into the previous user's role and permissions after the redirect.
      localStorage.removeItem(SESSION_KEY);
      const reason = (data as { error?: { message?: unknown } })?.error?.message;
      const notice = typeof reason === "string" && reason ? reason : "Your session has expired. Please sign in again.";
      if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
        sessionStorage.setItem(AUTH_NOTICE_KEY, notice);
        window.location.href = "/login";
      }
      const authError = new Error(notice);
      (authError as Error & { code?: string }).code = "AUTH_REQUIRED";
      throw authError;
    }
    // Location-scope refusals carry a machine-readable appCode. `error.code` is the HTTP
    // status number, so only call startsWith on an actual string.
    const errBody = data as {
      message?: string;
      error?: { code?: unknown; appCode?: unknown; message?: string } | string;
    };
    const err = errBody.error && typeof errBody.error === "object" ? errBody.error : undefined;
    const appCode = typeof err?.appCode === "string" ? err.appCode : typeof err?.code === "string" ? err.code : "";
    if (res.status === 403 && appCode.startsWith("SCOPE_")) {
      const scopeError = new Error(err?.message || errBody.message || "You do not have access to this location.");
      (scopeError as Error & { code?: string }).code = appCode;
      throw scopeError;
    }
    if (res.status === 403) {
      const denied = new Error(err?.message || errBody.message || "You do not have permission to do this.");
      (denied as Error & { code?: string; status?: number }).code = appCode || "PERMISSION_DENIED";
      (denied as Error & { code?: string; status?: number }).status = 403;
      throw denied;
    }
    const msg =
      errBody.message ||
      err?.message ||
      (typeof errBody.error === "string" ? errBody.error : "") ||
      res.statusText ||
      "Request failed";
    throw new Error(msg);
  }
  const body = data as { success?: boolean; data?: T };
  return (body.data !== undefined ? body.data : data) as T;
}

export const api = {
  async get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    const url = new URL(`${API_BASE}${path}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined) url.searchParams.set(k, String(v));
      });
    }
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: authHeaders(),
      credentials: "include",
      cache: "no-store",
    });
    return handleResponse<T>(res);
  },

  async getPaged<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<{ data: T; pagination: PageInfo }> {
    const url = new URL(`${API_BASE}${path}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined) url.searchParams.set(k, String(v));
      });
    }
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: authHeaders(),
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) {
      await handleResponse(res);
    }
    const body = await res.json().catch(() => ({}));
    const data = (body && typeof body === "object" && "data" in body ? (body as { data: T }).data : body) as T;
    return { data, pagination: pageInfoFromBody(body) };
  },

  async post<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: authHeaders(),
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const isAuthEndpoint =
      path.includes("/auth/login") || path.includes("/auth/logout");
    return handleResponse<T>(res, isAuthEndpoint);
  },

  async put<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PUT",
      headers: authHeaders(),
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    return handleResponse<T>(res);
  },

  async patch<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PATCH",
      headers: authHeaders(),
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    return handleResponse<T>(res);
  },

  async delete<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "DELETE",
      headers: authHeaders(),
      credentials: "include",
      cache: "no-store",
    });
    return handleResponse<T>(res);
  },
};

export async function downloadFile(path: string, filename: string): Promise<void> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "GET",
    headers: authHeaders(),
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = (data as { error?: { message?: string }; message?: string }).error;
    throw new Error(err?.message || (data as { message?: string }).message || "Download failed");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
