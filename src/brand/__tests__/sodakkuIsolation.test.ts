/** Sodakku must carry nothing of Selorg's and must mark what is not approved yet. */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolveBuildBrand } from "../../../brand.config.mjs";
import { sodakkuProfile } from "../profiles/sodakku";
import { selorgProfile } from "../profiles/selorg";
import { brand } from "@/brand";

const root = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8").replace(/\r\n/g, "\n");
const sodakkuRun = resolveBuildBrand() === "sodakku";
const publicDir = path.join(root, "brand/sodakku/public");

describe("Sodakku admin profile", () => {
  it("has no Selorg value", () => {
    expect(JSON.stringify(sodakkuProfile)).not.toMatch(/selorg/i);
    expect(read("src/brand/profiles/sodakku.ts")).not.toMatch(/selorg/i);
  });

  it("has the same fields as Selorg", () => {
    expect(Object.keys(sodakkuProfile).sort()).toEqual(Object.keys(selorgProfile).sort());
  });

  it("uses the approved name and marks unapproved values", () => {
    expect(sodakkuProfile.name).toBe("Sodakku");
    expect(sodakkuProfile.consoleTitle).toBe("Sodakku Admin");
    expect(sodakkuProfile.customerDomain).toMatch(/\.invalid$/);
    expect(sodakkuProfile.sampleEmails.signIn).toMatch(/@example\.com$/);
    expect(sodakkuProfile.pendingApprovals.length).toBeGreaterThan(0);
  });
});

describe("Sodakku logo and favicons", () => {
  it("serves only Sodakku files from its own public folder", () => {
    expect(fs.readdirSync(publicDir).sort()).toEqual(
      ["apple-touch-icon.png", "favicon.ico", "favicon.png", "sodakku-admin-logo.png"].sort(),
    );
    expect(path.basename(sodakkuProfile.logoUrl)).toBe("sodakku-admin-logo.png");
  });

  it("keeps the supplied logo file unchanged as the source", () => {
    const source = path.join(root, "brand/sodakku/source/sodakku-admin-logo.png");
    expect(fs.existsSync(source)).toBe(true);
    // PNG signature
    expect(fs.readFileSync(source).subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  });
});

describe("Sodakku theme", () => {
  const css = read("src/brand/theme/sodakku.css");
  const blocks = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => ({
    selector: m[1]!.replace(/\/\*[\s\S]*?\*\//g, "").trim(),
    vars: [...m[2]!.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((v) => [v[1], v[2]!.trim()] as const),
  }));

  it("sets the same variables in light and dark mode", () => {
    expect(blocks.map((b) => b.selector)).toEqual([":root", '[data-om-theme="dark"]']);
    expect(blocks[0]!.vars.map(([k]) => k).sort()).toEqual(blocks[1]!.vars.map(([k]) => k).sort());
  });

  it("uses the Sodakku blue and yellow", () => {
    const light = Object.fromEntries(blocks[0]!.vars);
    expect(light).toMatchObject({
      "--brand": "#0d4d96",
      "--brand-dark": "#0a3b73",
      "--bsoft": "#fdf7c2",
      "--cta": "#f3e008",
      "--on-cta": "#0d4d96",
    });
  });

  it("defines every brand role that tokens.css defaults", () => {
    const tokens = read("src/styles/tokens.css");
    for (const v of ["--brand", "--brand-dark", "--bsoft", "--cta", "--cta-hover", "--on-cta", "--brand-glow"]) {
      expect(tokens, v).toContain(`${v}:`);
      expect(css, v).toContain(`${v}:`);
    }
  });
});

describe("no visible Selorg text outside the brand files", () => {
  // Allowed: storage keys and an API sentinel (Phase 2: no renames), and
  // design-reference fixture rows that are never rendered.
  const allowedLine = [
    /"selorg-admin-session"/,
    /"selorg-auth-notice"/,
    /"selorg-admin-notices"/,
    /"selorg-admin-ui"/,
    /"no-email@selorg\.internal"/,
  ];
  const skipFile = (rel: string) =>
    rel.startsWith("src/brand/") ||
    rel.startsWith("src/services/workspace/data/") ||
    /\.test\.tsx?$/.test(rel);

  function walk(dir: string): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) return walk(full);
      return /\.(ts|tsx)$/.test(e.name) ? [full] : [];
    });
  }

  it("finds Selorg only in comments, storage keys and unused fixtures", () => {
    const hits: string[] = [];
    for (const full of walk(path.join(root, "src"))) {
      const rel = path.relative(root, full).replace(/\\/g, "/");
      if (skipFile(rel)) continue;
      const code = read(rel).replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
      code.split("\n").forEach((line, i) => {
        const text = line.replace(/(^|[^:"'`])\/\/.*$/, "$1");
        if (/selorg/i.test(text) && !allowedLine.some((re) => re.test(text))) hits.push(`${rel}:${i + 1}: ${text.trim()}`);
      });
    }
    expect(hits).toEqual([]);
  });
});

describe.runIf(sodakkuRun)("active brand in a Sodakku run", () => {
  it("is Sodakku", () => {
    expect(brand).toBe(sodakkuProfile);
  });
});
