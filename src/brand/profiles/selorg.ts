import type { AdminBrandProfile } from "../types";

/** Selorg: the values the dashboard showed before white-labelling. Do not change. */
export const selorgProfile: AdminBrandProfile = {
  id: "selorg",
  name: "Selorg",
  consoleTitle: "Selorg Admin",
  logoUrl: "/selorg-admin-logo.png",
  walletName: "Selorg Wallet",
  filePrefix: "selorg",
  customerDomain: "selorg.in",
  sampleEmails: { signIn: "arun@selorg.in", newAdmin: "priya@selorg.com" },
  pendingApprovals: [],
};

export default selorgProfile;
