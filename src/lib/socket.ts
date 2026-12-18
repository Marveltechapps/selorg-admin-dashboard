import { io, Socket } from "socket.io-client";
import { apiOrigin } from "./apiClient";

const SOCKET_URL =
  (import.meta.env["VITE_SOCKET_URL"] as string | undefined) ||
  apiOrigin();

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
