import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { brand } from "@/brands";
import selorg from "@/brands/selorg";
import sodakku from "@/brands/sodakku";
import { brandEnvDir, brandEnvProblems, resolveBrandKey } from "@/brands/select";

const read = (p: string) => readFileSync(resolve(__dirname, p), "utf8");

describe("selorg stays the default", () => {
  it("is the active brand with today's values", () => {
    expect(brand.key).toBe("selorg");
    expect(selorg.consoleTitle).toBe("Selorg Admin");
    expect(selorg.logo).toBe("/selorg-admin-logo.png");
    expect(selorg.chartPrimary).toBe("#1e8e43");
  });

  it("keeps the new tokens equal to the old literals", () => {
    const tokens = read("../styles/tokens.css");
    expect(tokens).toContain("--brand: #1e8e43;");
    expect(tokens).toContain("--brand-ink: var(--brand);");
    expect(tokens).toContain("--brand-line: var(--brand);");
    expect(tokens).toContain("--brand-ink-hover: #166f35;");
    expect(tokens).toContain("--on-brand: #fff;");
    expect(tokens).toContain("--brand-shadow-rgb: 30 142 67;");
    expect(read("selorg/theme.css")).not.toMatch(/--[a-z-]+\s*:/);
  });
});

describe("sodakku", () => {
  it("uses its own name, logo and primary colour", () => {
    expect(sodakku.name).toBe("Sodakku");
    expect(sodakku.logo.startsWith("/brands/sodakku/")).toBe(true);
    expect(sodakku.chartPrimary).toBe("#F3E008");
    expect(read("sodakku/theme.css")).toContain("--brand: #f3e008;");
    for (const value of Object.values(sodakku).flatMap((v) => (typeof v === "object" ? Object.values(v) : [v]))) {
      expect(String(value).toLowerCase()).not.toContain("selorg");
    }
  });
});

describe("brand selection and API guard", () => {
  it("defaults to selorg and rejects unknown brands", () => {
    expect(resolveBrandKey(undefined)).toBe("selorg");
    expect(resolveBrandKey(" Sodakku ")).toBe("sodakku");
    expect(() => resolveBrandKey("other")).toThrow(/Unknown BRAND/);
  });

  it("isolates partner env files from the Selorg root .env", () => {
    expect(brandEnvDir("selorg")).toBeUndefined();
    expect(brandEnvDir("sodakku")).toBe("env/sodakku");
  });

  it("requires sodakku to name a non-Selorg API host", () => {
    expect(brandEnvProblems("selorg", {})).toEqual([]);
    expect(brandEnvProblems("sodakku", {})).toHaveLength(1);
    for (const url of ["https://api.selorg.com", "https://selorg.in/api", "https://dev.api.selorg.com"]) {
      expect(brandEnvProblems("sodakku", { VITE_API_URL: url })[0]).toMatch(/Selorg host/);
    }
    expect(brandEnvProblems("sodakku", { VITE_API_URL: "https://api.example.test", VITE_SOCKET_URL: "https://api.selorg.com" })).toHaveLength(1);
    expect(brandEnvProblems("sodakku", { VITE_API_URL: "https://api.example.test" })).toEqual([]);
  });

  it("treats blank values as missing", () => {
    expect(brandEnvProblems("sodakku", { VITE_API_URL: "   ", VITE_API_BASE_URL: "" })[0]).toMatch(/VITE_API_URL is not set/);
  });

  it("a partner production build refuses loopback, LAN and plain-http hosts; dev allows them", () => {
    for (const url of ["http://localhost:3333", "https://127.0.0.1:3333", "http://192.168.1.4:3333", "http://api.example.test"]) {
      expect(brandEnvProblems("sodakku", { VITE_API_URL: url }, true)[0]).toMatch(/public https URL/);
      expect(brandEnvProblems("sodakku", { VITE_API_URL: url }, false)).toEqual([]);
    }
    expect(brandEnvProblems("sodakku", { VITE_API_URL: "https://api.example.test", VITE_SOCKET_URL: "http://localhost:3333" }, true)).toHaveLength(1);
    expect(brandEnvProblems("sodakku", { VITE_API_URL: "https://api.example.test" }, true)).toEqual([]);
    expect(brandEnvProblems("selorg", { VITE_API_URL: "http://localhost:3333" }, true)).toEqual([]);
  });

  it("errors never echo the configured value", () => {
    const problems = brandEnvProblems("sodakku", { VITE_API_URL: "https://dev-api.selorg.com/secret-path" }, true).join(" ");
    expect(problems).not.toContain("secret-path");
  });
});
