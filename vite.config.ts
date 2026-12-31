import { defineConfig, loadEnv, type Plugin, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { BRANDS, PRERELEASE_MODE, absoluteAliases, prepareBrandEnv, resolveBuildBrand } from "./brand.config.mjs";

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

/** Sets the page title of a non-Selorg build. Selorg's index.html is served as it is. */
function brandTitle(title: string): Plugin {
  return {
    name: "brand-title",
    transformIndexHtml: (html) => html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`),
  };
}

export default defineConfig(({ command, mode }) => {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const brand = resolveBuildBrand();
  const brandConfig = BRANDS[brand];
  // Selorg: null, and Vite loads its .env files exactly as before. Other brands:
  // values only from their own env file, checked, and no .env file through Vite.
  const prerelease = mode === PRERELEASE_MODE;
  const brandEnv = prepareBrandEnv(brand, root, process.env, { release: command === "build", allowPending: prerelease });
  const env = brandEnv ?? loadEnv(mode, process.cwd(), "");
  const apiUrl = env["VITE_API_URL"] || process.env.VITE_API_URL || env["VITE_API_BASE_URL"] || process.env.VITE_API_BASE_URL || "";
  if (mode === "production" && !apiUrl) {
    throw new Error(
      "VITE_API_URL is required for a production build. The dashboard must be served on the same site as the API (for example admin.selorg.com with api.selorg.com) because the session cookie is SameSite=Strict.",
    );
  }
  const apiTarget = apiUrl || "http://localhost:3333";

  return {
    plugins: [react(), ...(brandConfig.title ? [brandTitle(brandConfig.title)] : [])],
    ...(brandEnv ? { envDir: false as const, publicDir: brandConfig.publicDir ?? "public" } : {}),
    // A pre-release build never overwrites dist/, so it can't be mistaken for a release.
    ...(brandEnv && prerelease ? { build: { outDir: `dist-${brand}-preview` } } : {}),
    optimizeDeps: {
      include: ["jsbarcode"],
    },
    resolve: {
      alias: {
        ...absoluteAliases(brand, root),
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      // Bind all interfaces so the dashboard is reachable on the LAN
      // (http://<this-pc-ip>:5173). Default Vite is localhost-only.
      host: true,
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
