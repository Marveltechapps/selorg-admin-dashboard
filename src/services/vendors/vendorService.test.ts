import { describe, expect, it } from "vitest";
import { toVendor } from "@/services/vendors/vendorService.real";

describe("toVendor", () => {
  it("maps a backend vendor document to the admin view model", () => {
    const v = toVendor({
      _id: "v1",
      vendorCode: "VND-1",
      vendorName: "Freshfarm Agro",
      category: "Fruits & Vegetables",
      contact: { name: "Ramesh", phone: "+91 98450 33110", email: "ramesh@freshfarm.in" },
      address: { line1: "12 Market Rd", city: "Chennai", state: "Tamil Nadu", pincode: "600001" },
      taxInfo: { gstin: "33ABCDE1234F1Z5", pan: "ABCDE1234F" },
      paymentTerms: "net30",
      leadTimeDays: 1,
      status: "on_hold",
      statusReason: "Docs pending",
    });
    expect(v).toMatchObject({ id: "v1", code: "VND-1", vendorName: "Freshfarm Agro", status: "on_hold", statusReason: "Docs pending" });
    expect(v.address.pincode).toBe("600001");
  });

  it("falls back safely for legacy or partial documents", () => {
    const v = toVendor({ _id: "v2", name: "Legacy Co", code: "L-1", status: "whatever", address: { zipCode: "560001" } });
    expect(v).toMatchObject({ vendorName: "Legacy Co", code: "L-1", status: "pending", category: "Other", paymentTerms: "net15" });
    expect(v.address.pincode).toBe("560001");
    expect(v.contact.email).toBe("");
  });
});
