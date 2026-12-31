/**
 * Build-time brand selection for the admin dashboard.
 *
 * The brand comes only from the APP_BRAND variable of the machine that runs
 * Vite. Unset means Selorg, exactly as before. Nothing a browser sends can pick
 * a brand.
 *
 * Selorg keeps Vite's normal behaviour: `.env`, `.env.local`, `.env.[mode]`
 * and the `public/` folder.
 *
 * Any other brand:
 *  - loads no `.env*` file through Vite (envDir: false);
 *  - reads its VITE_* values only from its own env file;
 *  - is refused if a VITE_* value came from anywhere else, such as the shell;
 *  - serves only its own public folder (logo and favicons).
 */
import fs from "node:fs";
import path from "node:path";

export const DEFAULT_BRAND = "selorg";

/** Vite mode of a pre-release build of a non-Selorg brand (`vite build --mode prerelease`). */
export const PRERELEASE_MODE = "prerelease";

export const BRANDS = {
  selorg: {
    envFile: null,
    publicDir: null,
    title: null,
    aliases: {
      "@active-brand-profile": "./src/brand/profiles/selorg.ts",
      "@active-brand-theme": "./src/brand/theme/selorg.css",
      "@active-brand-extensions": "./src/brand/extensions/selorg.ts",
    },
  },
  sodakku: {
    envFile: ".env.sodakku",
    publicDir: "brand/sodakku/public",
    title: "Sodakku Admin",
    aliases: {
      "@active-brand-profile": "./src/brand/profiles/sodakku.ts",
      "@active-brand-theme": "./src/brand/theme/sodakku.css",
      "@active-brand-extensions": "./src/brand/extensions/sodakku.ts",
    },
  },
};

/** The env files Vite would load for Selorg in any mode. */
export const SELORG_ENV_FILES = [
  ".env",
  ".env.local",
  ".env.development",
  ".env.development.local",
  ".env.production",
  ".env.production.local",
];

export const SELORG_HOST_PATTERN = /(^|\.)selorg\.(com|in|internal)$/i;
export const PLACEHOLDER_PATTERN = /SODAKKU_PLACEHOLDER|\.invalid(?=[/:]|$)/i;
const LOCAL_HOST_PATTERN = /^(localhost|127\.0\.0\.1|\[::1\])$/i;
const URL_KEYS = ["VITE_API_URL", "VITE_API_BASE_URL", "VITE_SOCKET_URL"];

export function resolveBuildBrand(env = process.env) {
  const raw = String(env.APP_BRAND ?? "").trim().toLowerCase();
  if (!raw) return DEFAULT_BRAND;
  if (!Object.prototype.hasOwnProperty.call(BRANDS, raw)) {
    throw new Error(`Unknown APP_BRAND "${env.APP_BRAND}". Use one of: ${Object.keys(BRANDS).join(", ")}.`);
  }
  return raw;
}

/** Brand aliases as absolute paths, for Vite and Vitest. */
export function absoluteAliases(brand, root) {
  return Object.fromEntries(
    Object.entries(BRANDS[brand].aliases).map(([alias, target]) => [alias, path.resolve(root, target)]),
  );
}

/** Minimal KEY=VALUE parser (comments, blank lines, optional quotes). */
export function parseEnv(text) {
  const out = {};
  for (const line of String(text).split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)?\s*$/.exec(line);
    if (!m) continue;
    let value = (m[2] ?? "").trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "");
    }
    out[m[1]] = value;
  }
  return out;
}

function readEnvFile(file) {
  return fs.existsSync(file) ? parseEnv(fs.readFileSync(file, "utf8")) : {};
}

/** Values from the Selorg env files, merged. */
export function selorgEnvValues(root) {
  return Object.assign({}, ...SELORG_ENV_FILES.map((f) => readEnvFile(path.join(root, f))));
}

function hostOf(value) {
  try {
    return new URL(value).hostname;
  } catch {
    return null;
  }
}

/**
 * Problems with a non-Selorg brand's env values. `release` is true for
 * `vite build`, which needs a real https API that is not Selorg's.
 */
export function brandEnvIssues(brand, values, processEnv, selorgValues, { release }) {
  const issues = [];
  const file = BRANDS[brand].envFile;
  for (const key of Object.keys(processEnv)) {
    if (key.startsWith("VITE_") && processEnv[key] !== undefined && processEnv[key] !== values[key]) {
      issues.push(`${key} is set outside ${file}; ${brand} reads VITE_* values only from ${file}`);
    }
  }
  for (const [key, value] of Object.entries(values)) {
    if (!value) continue;
    const host = hostOf(value);
    if (host && SELORG_HOST_PATTERN.test(host)) {
      issues.push(`${key} points at a Selorg host (${host})`);
      continue;
    }
    if (selorgValues[key] === value && !(host && LOCAL_HOST_PATTERN.test(host))) {
      issues.push(`${key} has the same value as Selorg's env file; set the approved ${brand} value`);
    }
  }
  if (release) {
    const api = values.VITE_API_URL || values.VITE_API_BASE_URL || "";
    if (!api) issues.push(`VITE_API_URL is missing; set the approved ${brand} API URL`);
    else if (PLACEHOLDER_PATTERN.test(api)) issues.push(`VITE_API_URL is still a placeholder (${api}); set the approved ${brand} API URL`);
    else if (!api.startsWith("https://")) issues.push(`VITE_API_URL must use https for a ${brand} build`);
    for (const key of URL_KEYS) {
      if (key !== "VITE_API_URL" && values[key] && PLACEHOLDER_PATTERN.test(values[key])) {
        issues.push(`${key} is still a placeholder (${values[key]})`);
      }
    }
  }
  return issues;
}

/**
 * For Selorg returns null and changes nothing. For another brand, checks its
 * env file and copies its VITE_* values into processEnv (Vite reads them from
 * there because envDir is false), then returns those values.
 *
 * `allowPending` (pre-release builds only) turns the pendingApprovals refusal
 * into a warning. Every other check still applies.
 */
export function prepareBrandEnv(brand, root, processEnv = process.env, { release = false, allowPending = false } = {}) {
  const file = BRANDS[brand].envFile;
  if (!file) return null;
  const full = path.join(root, file);
  if (!fs.existsSync(full)) {
    throw new Error(`${file} is missing. Copy ${file}.example to ${file} and set the approved ${brand} values.`);
  }
  const values = parseEnv(fs.readFileSync(full, "utf8"));
  const issues = brandEnvIssues(brand, values, processEnv, selorgEnvValues(root), { release });
  if (release) {
    const profile = path.join(root, "src/brand/profiles", `${brand}.ts`);
    if (fs.existsSync(profile)) {
      const text = fs.readFileSync(profile, "utf8");
      const block = text.match(/pendingApprovals:\s*\[([\s\S]*?)\]/);
      if (block && /['"`]/.test(block[1])) {
        if (allowPending) {
          console.warn(`\n[brand] PRE-RELEASE ${brand} build: pending approvals remain, so do not release it as production.\n`);
        } else {
          issues.push(`${brand} still has pending approvals; a production build is refused until they are cleared`);
        }
      }
    }
  }
  if (issues.length) {
    throw new Error(`${file} is not safe to run ${brand}:\n - ${issues.join("\n - ")}`);
  }
  for (const [key, value] of Object.entries(values)) {
    if (key.startsWith("VITE_")) processEnv[key] = value;
  }
  return values;
}
