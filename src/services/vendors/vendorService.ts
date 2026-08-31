import type { Vendor } from "@/types/vendor";

export interface VendorService {
  list(): Promise<Vendor[]>;
  setStatus(id: string, status: Vendor["status"]): Promise<Vendor>;
}
