import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { brandEnvDir, brandEnvProblems, DEFAULT_BRAND, resolveBrandKey, type BrandKey } from "./src/brands/select";

const SODAKKU_HEAD = {
  title: "Sodakku Admin",
  icons: [
    '<link rel="icon" href="/brands/sodakku/favicon.ico" sizes="any" />',
    '<link rel="icon" type="image/png" href="/brands/sodakku/favicon.png" />',
    '<link rel="apple-touch-icon" href="/brands/sodakku/apple-touch-icon.png" />',
  ],
};

const BRAND_HEADS: Partial<Record<BrandKey, typeof SODAKKU_HEAD>> = { sodakku: SODAKKU_HEAD };

/** Rewrites the title and icon links in index.html for partner brands; Selorg's HTML is untouched. */
function brandHtml(key: BrandKey): Plugin {
  return {
    name: "brand-html",
    transformIndexHtml(html) {
      const head = BRAND_HEADS[key];
      if (key === DEFAULT_BRAND || !head) return html;
      return html
        .replace(/<title>[^<]*<\/title>/, `<title>${head.title}</title>`)
        .replace(/[ \t]*<link rel="(icon|apple-touch-icon)"[^>]*>\r?\n/g, "")
        .replace("</title>", `</title>\n    ${head.icons.join("\n    ")}`);
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const brand = resolveBrandKey(process.env["BRAND"]);
  const envDir = brandEnvDir(brand);
  const env = loadEnv(mode, envDir ? fileURLToPath(new URL(`./${envDir}`, import.meta.url)) : process.cwd(), "");
  const problems = brandEnvProblems(brand, env, command === "build" && mode === "production");
  if (problems.length > 0) {
    throw new Error(`Brand "${brand}" is not configured:\n- ${problems.join("\n- ")}`);
  }
  const apiTarget = env["VITE_API_URL"] || "http://localhost:3333";
  const brandDir = `./src/brands/${brand}`;

  return {
    plugins: [react(), brandHtml(brand)],
    ...(envDir ? { envDir } : {}),
    optimizeDeps: {
      include: ["jsbarcode"],
    },
    resolve: {
      alias: {
        "@brand/active": fileURLToPath(new URL(`${brandDir}/index.ts`, import.meta.url)),
        "@brand/theme.css": fileURLToPath(new URL(`${brandDir}/theme.css`, import.meta.url)),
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
