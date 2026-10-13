import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { resolveBrandKey } from "./src/brands/select";

const brandDir = `./src/brands/${resolveBrandKey(process.env["BRAND"])}`;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@brand/active": fileURLToPath(new URL(`${brandDir}/index.ts`, import.meta.url)),
      "@brand/theme.css": fileURLToPath(new URL(`${brandDir}/theme.css`, import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    css: true,
  },
});
