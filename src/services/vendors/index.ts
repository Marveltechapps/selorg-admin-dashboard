import { mockVendorService } from "@/services/vendors/vendorService.mock";
import { realVendorService } from "@/services/vendors/vendorService.real";
import type { VendorService } from "@/services/vendors/vendorService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const vendorService: VendorService = USE_MOCKS ? mockVendorService : realVendorService;
