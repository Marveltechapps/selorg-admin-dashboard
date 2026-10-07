const API_BASE = import.meta.env["VITE_API_BASE_URL"] || import.meta.env["VITE_API_URL"] || "http://localhost:3333";
const TOKEN_KEY = "selorg-admin-token";
const SESSION_KEY = "selorg-admin-session";
/** Why the last session ended (role changed, account deactivated, expired), shown once on the login page. */
export const AUTH_NOTICE_KEY = "selorg-auth-notice";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function handleResponse<T>(res: Response, isAuthEndpoint = false): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // On the login endpoint itself, always surface the real server message so the
    // UI can show "Invalid credentials" rather than a generic redirect message.
    if (res.status === 401 && !isAuthEndpoint) {
      removeToken();
      // Expired or revoked token: drop the persisted session too, or the console would boot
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

  async post<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: authHeaders(),
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const isAuthEndpoint =
      path.includes("/auth/login") || path.includes("/auth/logout") || path.includes("/auth/otp/");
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
