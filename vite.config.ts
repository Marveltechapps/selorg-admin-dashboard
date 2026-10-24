import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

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
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
