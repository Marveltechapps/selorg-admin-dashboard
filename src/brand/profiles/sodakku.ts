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
  customerDomain: "sodakku-placeholder.invalid",
  sampleEmails: { signIn: "name@example.com", newAdmin: "name@example.com" },
  pendingApprovals: [
    "Admin API URL (VITE_API_URL in .env.sodakku; the build is refused until it is set)",
    "Admin dashboard domain (must be on the same site as the API: the session cookie is SameSite=Strict)",
    "Customer web domain (the Home builder preview shows sodakku-placeholder.invalid)",
    "Staff email domain (input hints show name@example.com)",
  ],
};

export default sodakkuProfile;
