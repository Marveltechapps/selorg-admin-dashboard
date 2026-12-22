/**
 * Brand-only UI on shared pages. Selorg gets nothing (its pages are unchanged);
 * Sodakku gets the profit share payouts panel on Payments & Finance.
 */
import { describe, expect, it } from "vitest";
import { resolveBuildBrand } from "../../../brand.config.mjs";
import { PaymentsExtension } from "@active-brand-extensions";
import * as selorgExtensions from "../extensions/selorg";
import { ProfitSharePanel } from "@/modules/commerce/profitShare/ProfitSharePanel";

const active = resolveBuildBrand();

describe("brand extensions", () => {
  it("Selorg adds nothing to shared pages", () => {
    expect(selorgExtensions.PaymentsExtension).toBeNull();
  });

  it.runIf(active === "selorg")("a Selorg run resolves the empty extensions", () => {
    expect(PaymentsExtension).toBeNull();
  });

  it.runIf(active === "sodakku")("a Sodakku run shows the profit share panel on Payments", () => {
    expect(PaymentsExtension).toBe(ProfitSharePanel);
  });
});
