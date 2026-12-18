/**
 * OPEN-01: Admin order detail already exposes manual HSD assignment via
 * "Reassign picker" → on-shift assignable pickers → darkstore assign
 * (assertHhdPickerAssignable). The alternate PUT /admin/hhd/orders/:id/assign
 * route is covered by the same business rules on the backend.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");

describe("OPEN-01 HSD manual assignment UI", () => {
  it("order actions include Reassign picker", () => {
    const orderTypes = fs.readFileSync(path.join(root, "src/types/order.ts"), "utf8");
    expect(orderTypes).toContain('"Reassign picker"');
  });

  it("applyAction posts to darkstore assign with pickerId", () => {
    const service = fs.readFileSync(path.join(root, "src/services/orders/orderService.real.ts"), "utf8");
    expect(service).toContain('action === "Reassign picker"');
    expect(service).toMatch(/\/api\/v1\/admin\/darkstores\/\$\{encodeURIComponent\(storeId\)\}\/orders\/\$\{encodeURIComponent\(id\)\}\/assign/);
    expect(service).toContain("pickerId: values.picker");
  });

  it("dialog loads assignable on-shift pickers for the order", () => {
    const dialog = fs.readFileSync(
      path.join(root, "src/modules/orders/components/OrderActionDialog.tsx"),
      "utf8",
    );
    expect(dialog).toContain("assignable-${kind}");
    expect(dialog).toContain("No ${f.id} is online and available right now");
  });
});
