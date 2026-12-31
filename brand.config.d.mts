export type BrandId = "selorg" | "sodakku";

export interface BrandBuildConfig {
  envFile: string | null;
  publicDir: string | null;
  title: string | null;
  aliases: Record<"@active-brand-profile" | "@active-brand-theme", string>;
}

export const DEFAULT_BRAND: BrandId;
export const PRERELEASE_MODE: string;
export const BRANDS: Record<BrandId, BrandBuildConfig>;
export const SELORG_ENV_FILES: string[];
export const SELORG_HOST_PATTERN: RegExp;
export const PLACEHOLDER_PATTERN: RegExp;

export function resolveBuildBrand(env?: Record<string, string | undefined>): BrandId;
export function absoluteAliases(brand: BrandId, root: string): Record<string, string>;
export function parseEnv(text: string): Record<string, string>;
export function selorgEnvValues(root: string): Record<string, string>;
export function brandEnvIssues(
  brand: BrandId,
  values: Record<string, string>,
  processEnv: Record<string, string | undefined>,
  selorgValues: Record<string, string>,
  options: { release: boolean },
): string[];
export function prepareBrandEnv(
  brand: BrandId,
  root: string,
  processEnv?: Record<string, string | undefined>,
  options?: { release?: boolean; allowPending?: boolean },
): Record<string, string> | null;
