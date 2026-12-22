#!/usr/bin/env node
/**
 * Runs a Node script as a brand:
 *   node scripts/brand-exec.mjs <brand> <script> [args...]
 * It only sets APP_BRAND. vite.config.ts does the env loading and checks.
 */
import { spawnSync } from "node:child_process";
import { resolveBuildBrand } from "../brand.config.mjs";

const [brandArg, script, ...rest] = process.argv.slice(2);
if (!brandArg || !script) {
  console.error("Usage: node scripts/brand-exec.mjs <brand> <script> [args...]");
  process.exit(2);
}
const brand = resolveBuildBrand({ APP_BRAND: brandArg });
const result = spawnSync(process.execPath, [script, ...rest], {
  stdio: "inherit",
  env: { ...process.env, APP_BRAND: brand },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
