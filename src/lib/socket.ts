import { io, Socket } from "socket.io-client";
import { apiOrigin } from "./apiClient";

function resolveSocketUrl(): string {
  // Dev uses the Vite origin. `/socket.io` is proxied to the API, so a
  // dashboard opened as http://192.168.x.x:5173 still reaches this PC.
  // VITE_SOCKET_URL is rewritten to 127.0.0.1 in sodakku-dev, which a phone
  // would treat as itself.
  if (import.meta.env.DEV) return apiOrigin();
  return (import.meta.env["VITE_SOCKET_URL"] as string | undefined) || apiOrigin();
}

const SOCKET_URL = resolveSocketUrl();

let socket: Socket | null = null;

/**
 * Lazily open a Socket.IO connection. The session is the httpOnly
 * `selorg_admin_token` cookie (`withCredentials`), not a localStorage token.
 * Callers are expected to be inside a React tree — pair with `useEffect`
 * cleanup that just removes their listeners (do NOT disconnect here since the
 * singleton is shared across pages).
 */
export function getSocket(): Socket | null {
  if (socket && socket.connected) return socket;
  if (socket && !socket.connected) {
    socket.auth = {};
    socket.connect();
    return socket;
  }
  socket = io(SOCKET_URL, {
    withCredentials: true,
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    transports: ["websocket", "polling"],
  });
  return socket;
}

/** Force-close the connection (used on logout). */
export function closeSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
