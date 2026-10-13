/** Node-safe brand selection used by vite.config.ts; no browser imports. */
export const BRAND_KEYS = ["selorg", "sodakku"] as const;
export type BrandKey = (typeof BRAND_KEYS)[number];

export const DEFAULT_BRAND: BrandKey = "selorg";

export function resolveBrandKey(raw: string | undefined): BrandKey {
  const key = (raw ?? "").trim().toLowerCase() || DEFAULT_BRAND;
  if (!(BRAND_KEYS as readonly string[]).includes(key)) {
    throw new Error(`Unknown BRAND "${raw}". Expected one of: ${BRAND_KEYS.join(", ")}.`);
  }
  return key as BrandKey;
}

/**
 * Partner brands read env files only from env/<brand>/ so the Selorg .env files in the
 * project root are never loaded for them.
 */
export function brandEnvDir(key: BrandKey): string | undefined {
  return key === DEFAULT_BRAND ? undefined : `env/${key}`;
}

const API_VARS = ["VITE_API_URL", "VITE_API_BASE_URL", "VITE_SOCKET_URL"] as const;
const SELORG_HOST = /(^|\.)selorg\.(com|in)$/i;

function hostOf(value: string): string | null {
  try {
    return new URL(value).hostname;
  } catch {
    return null;
  }
}

const LOOPBACK = /^(localhost|127\.|10\.|192\.168\.|0\.0\.0\.0|\[::1\]$)/i;

/**
 * A partner brand must name its own API host explicitly: the code falls back to
 * http://localhost:3333 (the Selorg service) when nothing is set. A production build also
 * needs public https hosts, so a release can never ship pointing at a developer machine.
 * Values are never echoed.
 */
export function brandEnvProblems(key: BrandKey, env: Record<string, string | undefined>, production = false): string[] {
  if (key === DEFAULT_BRAND) return [];
  const problems: string[] = [];
  if (!env["VITE_API_URL"]?.trim() && !env["VITE_API_BASE_URL"]?.trim()) {
    problems.push(`VITE_API_URL is not set. Add it to env/${key}/.env.local (see env/${key}/.env.example).`);
  }
  for (const name of API_VARS) {
    const value = env[name]?.trim();
    if (!value) continue;
    const host = hostOf(value);
    if (!host) problems.push(`${name} is not a valid URL.`);
    else if (SELORG_HOST.test(host)) problems.push(`${name} points at a Selorg host; ${key} needs its own API.`);
    else if (production && (!value.startsWith("https://") || LOOPBACK.test(host))) {
      problems.push(`${name} must be a public https URL in a production build.`);
    }
  }
  return problems;
}
