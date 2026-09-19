import { realVendorService } from "@/services/vendors/vendorService.real";
import type { VendorService } from "@/services/vendors/vendorService";

export const vendorService: VendorService = realVendorService;
