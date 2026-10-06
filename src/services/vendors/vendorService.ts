import type { Vendor, VendorInput } from "@/types/vendor";

export interface VendorService {
  list(): Promise<Vendor[]>;
  create(input: VendorInput): Promise<Vendor>;
  update(id: string, input: Partial<VendorInput>): Promise<Vendor>;
  approve(id: string): Promise<Vendor>;
  setStatus(id: string, status: "on_hold" | "offboarded", reason: string): Promise<Vendor>;
}
