import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { absoluteAliases, resolveBuildBrand } from "./brand.config.mjs";

const brand = resolveBuildBrand();
const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [react()],
  // A non-Selorg test run must not see Selorg's .env values.
  ...(brand === "selorg" ? {} : { envDir: false as const }),
  resolve: {
    alias: {
      ...absoluteAliases(brand, root),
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
