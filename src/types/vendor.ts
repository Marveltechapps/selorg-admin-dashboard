export const VENDOR_CATEGORIES = [
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Bakery",
  "Staples & Grains",
  "Snacks & Beverages",
  "Meat & Seafood",
  "Frozen",
  "Personal Care",
  "Household",
  "Packaging",
  "Other",
] as const;
export type VendorCategory = (typeof VENDOR_CATEGORIES)[number];

export const VENDOR_PAYMENT_TERMS = [
  { value: "advance", label: "Advance" },
  { value: "net7", label: "Net 7 days" },
  { value: "net15", label: "Net 15 days" },
  { value: "net30", label: "Net 30 days" },
  { value: "net45", label: "Net 45 days" },
  { value: "net60", label: "Net 60 days" },
] as const;
export type VendorPaymentTerms = (typeof VENDOR_PAYMENT_TERMS)[number]["value"];

export type VendorStatus = "pending" | "active" | "on_hold" | "offboarded";

export interface VendorInput {
  vendorName: string;
  category: VendorCategory;
  contact: { name: string; phone: string; email: string };
  address: { line1: string; city: string; state: string; pincode: string };
  taxInfo: { gstin: string; pan: string };
  paymentTerms: VendorPaymentTerms;
  leadTimeDays: number;
}

export interface Vendor extends VendorInput {
  id: string;
  code: string;
  status: VendorStatus;
  statusReason?: string;
  createdAt?: string;
  updatedAt?: string;
}
