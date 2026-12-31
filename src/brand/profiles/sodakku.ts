import type { AdminBrandProfile } from "../types";

/**
 * Sodakku. The name and logo are approved (the Sodakku Admin logo supplied
 * for this dashboard). Values marked SODAKKU_PLACEHOLDER or `.invalid` are not
 * approved yet; see pendingApprovals.
 */
export const sodakkuProfile: AdminBrandProfile = {
  id: "sodakku",
  name: "Sodakku",
  consoleTitle: "Sodakku Admin",
  logoUrl: "/sodakku-admin-logo.png",
  walletName: "Sodakku Wallet",
  filePrefix: "sodakku",
  customerDomain: "sodakku.com",
  sampleEmails: { signIn: "name@example.com", newAdmin: "name@example.com" },
  pendingApprovals: [
    "trusted HTTPS on api.sodakku.com (VITE_API_URL is https://api.sodakku.com)",
    "trusted HTTPS certificate and Sodakku admin hosting on admin.sodakku.com (same site as the API: the session cookie is SameSite=Strict)",
    "trusted HTTPS and Sodakku customer web hosting on sodakku.com",
    "Staff email domain (input hints show name@example.com)",
  ],
};

export default sodakkuProfile;
