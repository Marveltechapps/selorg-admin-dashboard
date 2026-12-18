import { defineConfig, loadEnv, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

/** Dev page is http://localhost. A production Set-Cookie is Secure + host-scoped to the API, which the browser will not store for this origin. */
function devSessionProxy(target: string, ws = false): ProxyOptions {
  return {
    target,
    changeOrigin: true,
    secure: false,
    ws,
    cookieDomainRewrite: "",
    configure: (proxy) => {
      proxy.on("proxyRes", (proxyRes) => {
        const raw = proxyRes.headers["set-cookie"];
        if (!raw) return;
        proxyRes.headers["set-cookie"] = raw.map((cookie) => cookie.replace(/;\s*Secure/gi, ""));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiUrl = env["VITE_API_URL"] || process.env.VITE_API_URL || env["VITE_API_BASE_URL"] || process.env.VITE_API_BASE_URL || "";
  if (mode === "production" && !apiUrl) {
    throw new Error(
      "VITE_API_URL is required for a production build. The dashboard must be served on the same site as the API (for example admin.selorg.com with api.selorg.com) because the session cookie is SameSite=Strict.",
    );
  }
  const apiTarget = apiUrl || "http://localhost:3333";

  return {
    plugins: [react()],
    optimizeDeps: {
      include: ["jsbarcode"],
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        // Same-origin in the browser so the SameSite=Strict admin cookie is stored
        // and sent. A direct cross-site call to the API drops it and /me returns
        // "Access token required".
        "/api": devSessionProxy(apiTarget),
        "/socket.io": devSessionProxy(apiTarget, true),
      },
    },
  };
});
