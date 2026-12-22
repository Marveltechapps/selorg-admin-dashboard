/**
 * Selorg must look and behave exactly as before white-labelling. These are the
 * values the dashboard had before; if one changes, Selorg changed.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolveBuildBrand } from "../../../brand.config.mjs";
import { selorgProfile } from "../profiles/selorg";
import { brand } from "@/brand";

const root = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8").replace(/\r\n/g, "\n");
const selorgRun = resolveBuildBrand() === "selorg";

describe("Selorg admin profile (unchanged values)", () => {
  it("keeps the strings the dashboard showed before", () => {
    expect(selorgProfile).toEqual({
      id: "selorg",
      name: "Selorg",
      consoleTitle: "Selorg Admin",
      logoUrl: "/selorg-admin-logo.png",
      walletName: "Selorg Wallet",
      filePrefix: "selorg",
      customerDomain: "selorg.in",
      sampleEmails: { signIn: "arun@selorg.in", newAdmin: "priya@selorg.com" },
      pendingApprovals: [],
    });
  });

  it("keeps index.html, the public logo and favicons", () => {
    const html = read("index.html");
    expect(html).toContain("<title>Selorg Admin</title>");
    expect(html).toContain('<link rel="icon" href="/favicon.ico" sizes="any" />');
    expect(html).toContain('<link rel="icon" type="image/png" href="/favicon.png" />');
    expect(html).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
    for (const f of ["selorg-admin-logo.png", "favicon.ico", "favicon.png", "apple-touch-icon.png"]) {
      expect(fs.existsSync(path.join(root, "public", f)), f).toBe(true);
    }
    expect(fs.readdirSync(path.join(root, "public")).some((f) => /sodakku/i.test(f))).toBe(false);
  });

  it("keeps the Selorg colours; new roles default to them", () => {
    const tokens = read("src/styles/tokens.css");
    expect(tokens).toContain("--brand: #1e8e43;");
    expect(tokens).toContain("--bsoft: #e8f5ec;");
    expect(tokens).toContain("--brand: #37b061;");
    expect(tokens).toContain("--bsoft: #14301f;");
    expect(tokens).toContain("--brand-dark: #166f35;");
    expect(tokens).toContain("--cta: var(--brand);");
    expect(tokens).toContain("--cta-hover: var(--brand);");
    expect(tokens).toContain("--on-cta: #fff;");
    expect(tokens).toContain("--brand-glow: rgba(30, 142, 67, 0.3);");
    expect(read("src/brand/theme/selorg.css")).not.toMatch(/[{}:]/);
  });

  it("keeps the storage keys (Phase 2 rule: no renames)", () => {
    expect(read("src/lib/apiClient.ts")).toContain('const SESSION_KEY = "selorg-admin-session";');
    expect(read("src/lib/apiClient.ts")).toContain('AUTH_NOTICE_KEY = "selorg-auth-notice"');
    expect(read("src/store/sessionStore.ts")).toContain('{ name: "selorg-admin-session" }');
    expect(read("src/store/uiStore.ts")).toContain('name: "selorg-admin-ui"');
    expect(read("src/modules/notifications/liveNotices.ts")).toContain('STORAGE_KEY = "selorg-admin-notices"');
  });

  it.runIf(selorgRun)("is the active brand in a Selorg run", () => {
    expect(brand).toBe(selorgProfile);
  });
});
