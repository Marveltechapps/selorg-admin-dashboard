/** What the admin dashboard shows that depends on the brand. Fixed at build time. */
export interface AdminBrandProfile {
  id: "selorg" | "sodakku";
  /** Short brand name: sidebar, sign-in page and running text. */
  name: string;
  /** Console name: tab title, breadcrumb, logo alt text. */
  consoleTitle: string;
  /** Logo served from the brand's public folder. */
  logoUrl: string;
  /** Wallet name shown to admins ("Selorg Wallet"). */
  walletName: string;
  /** Prefix for downloaded file names ("selorg-sales-7d.csv"). */
  filePrefix: string;
  /** Customer storefront domain shown in the Home builder's preview bar. */
  customerDomain: string;
  /** Example emails in input placeholders. */
  sampleEmails: { signIn: string; newAdmin: string };
  /** Values that are placeholders until approved. Empty for a finished brand. */
  pendingApprovals: string[];
}
