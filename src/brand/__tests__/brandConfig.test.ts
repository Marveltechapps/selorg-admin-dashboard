import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BRANDS,
  absoluteAliases,
  brandEnvIssues,
  parseEnv,
  prepareBrandEnv,
  resolveBuildBrand,
} from "../../../brand.config.mjs";

const root = path.resolve(__dirname, "../../..");
const temps: string[] = [];
function tempRoot(files: Record<string, string>) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "admin-brand-"));
  temps.push(dir);
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
  return dir;
}
afterEach(() => {
  while (temps.length) fs.rmSync(temps.pop()!, { recursive: true, force: true });
});

describe("resolveBuildBrand", () => {
  it("defaults to selorg and rejects unknown brands", () => {
    expect(resolveBuildBrand({})).toBe("selorg");
    expect(resolveBuildBrand({ APP_BRAND: " Sodakku " })).toBe("sodakku");
    expect(() => resolveBuildBrand({ APP_BRAND: "acme" })).toThrow(/Unknown APP_BRAND/);
  });
});

describe("aliases", () => {
  it("point at files that exist, for every brand", () => {
    for (const id of Object.keys(BRANDS) as (keyof typeof BRANDS)[]) {
      for (const target of Object.values(absoluteAliases(id, root))) {
        expect(fs.existsSync(target), target).toBe(true);
      }
    }
  });

  it("give Selorg the public folder and Vite's normal env loading", () => {
    expect(BRANDS.selorg).toMatchObject({ envFile: null, publicDir: null, title: null });
    expect(BRANDS.sodakku.publicDir).toBe("brand/sodakku/public");
  });
});

describe("parseEnv", () => {
  it("reads keys, quotes and comments", () => {
    expect(parseEnv('# c\nA=1\r\nB="two words"\nC=x # note\n\nD=')).toEqual({ A: "1", B: "two words", C: "x", D: "" });
  });
});

describe("brandEnvIssues", () => {
  const ok = { VITE_API_URL: "https://api.sodakku.example" };
  it("accepts an approved-looking https API", () => {
    expect(brandEnvIssues("sodakku", ok, { ...ok }, {}, { release: true })).toEqual([]);
  });
  it("refuses VITE_* values set outside the brand file", () => {
    expect(brandEnvIssues("sodakku", ok, { ...ok, VITE_USE_MOCKS: "true" }, {}, { release: false })[0]).toMatch(/VITE_USE_MOCKS is set outside/);
    expect(brandEnvIssues("sodakku", ok, { VITE_API_URL: "https://api.selorg.com" }, {}, { release: false })[0]).toMatch(/set outside/);
  });
  it("refuses Selorg hosts and Selorg's own values", () => {
    expect(brandEnvIssues("sodakku", { VITE_API_URL: "https://api.selorg.com" }, {}, {}, { release: false })[0]).toMatch(/Selorg host/);
    expect(brandEnvIssues("sodakku", { VITE_SOCKET_URL: "https://x.selorg.in" }, {}, {}, { release: false })[0]).toMatch(/Selorg host/);
    expect(brandEnvIssues("sodakku", { VITE_API_URL: "https://shared.example" }, {}, { VITE_API_URL: "https://shared.example" }, { release: false })[0]).toMatch(/same value as Selorg/);
    expect(brandEnvIssues("sodakku", { VITE_API_URL: "http://localhost:3333" }, {}, { VITE_API_URL: "http://localhost:3333" }, { release: false })).toEqual([]);
  });
  it("needs a real https API for a build", () => {
    expect(brandEnvIssues("sodakku", {}, {}, {}, { release: true })[0]).toMatch(/missing/);
    expect(brandEnvIssues("sodakku", { VITE_API_URL: "https://api.sodakku-placeholder.invalid" }, {}, {}, { release: true })[0]).toMatch(/placeholder/);
    expect(brandEnvIssues("sodakku", { VITE_API_URL: "http://api.sodakku.example" }, {}, {}, { release: true })[0]).toMatch(/https/);
    expect(brandEnvIssues("sodakku", { VITE_API_URL: "https://api.sodakku-placeholder.invalid" }, {}, {}, { release: false })).toEqual([]);
  });
});

describe("prepareBrandEnv", () => {
  it("changes nothing for Selorg", () => {
    const env = { VITE_API_URL: "x" };
    expect(prepareBrandEnv("selorg", tempRoot({}), env, { release: true })).toBeNull();
    expect(env).toEqual({ VITE_API_URL: "x" });
  });
  it("needs the brand env file", () => {
    expect(() => prepareBrandEnv("sodakku", tempRoot({}), {}, {})).toThrow(/\.env\.sodakku is missing/);
  });
  it("loads only the brand file's values and refuses leaks", () => {
    const dir = tempRoot({
      ".env": "VITE_API_URL=https://api.selorg.com\nVITE_USE_MOCKS=false\n",
      ".env.sodakku": "APP_BRAND=sodakku\nVITE_API_URL=https://api.sodakku.example\n",
    });
    const env: Record<string, string | undefined> = { PATH: "p" };
    expect(prepareBrandEnv("sodakku", dir, env, { release: true })).toMatchObject({ VITE_API_URL: "https://api.sodakku.example" });
    expect(env).toEqual({ PATH: "p", VITE_API_URL: "https://api.sodakku.example" });
    expect(() => prepareBrandEnv("sodakku", dir, { VITE_USE_MOCKS: "false" }, {})).toThrow(/not safe/);
  });
  it("refuses pending approvals in a release, and only warns in a pre-release", () => {
    const withPending = (api: string) => {
      const dir = tempRoot({ ".env.sodakku": `VITE_API_URL=${api}\n` });
      fs.mkdirSync(path.join(dir, "src/brand/profiles"), { recursive: true });
      fs.writeFileSync(path.join(dir, "src/brand/profiles/sodakku.ts"), 'pendingApprovals: ["hosting"],');
      return dir;
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const dir = withPending("https://api.sodakku.example");
      expect(() => prepareBrandEnv("sodakku", dir, {}, { release: true })).toThrow(/pending approvals/);
      expect(warn).not.toHaveBeenCalled();
      expect(prepareBrandEnv("sodakku", dir, {}, { release: true, allowPending: true })).toMatchObject({ VITE_API_URL: "https://api.sodakku.example" });
      expect(warn).toHaveBeenCalledOnce();
      // The other checks still apply to a pre-release build.
      const leak = withPending("https://api.selorg.com");
      expect(() => prepareBrandEnv("sodakku", leak, {}, { release: true, allowPending: true })).toThrow(/Selorg host/);
    } finally {
      warn.mockRestore();
    }
  });
});
