import type { Brand } from "../types";

/**
 * Only the name, admin logo and primary colour (#F3E008) were supplied; the support
 * domain sodakku.com comes from admin@sodakku.com. Nothing else is invented.
 */
const brand: Brand = {
  key: "sodakku",
  name: "Sodakku",
  consoleTitle: "Sodakku Admin",
  logo: "/brands/sodakku/admin-logo.png",
  sidebarSub: "Admin",
  loginSub: "Admin dashboard",
  emailPlaceholders: { login: "name@sodakku.com", user: "name@sodakku.com" },
  storefrontHost: "",
  chartPrimary: "#F3E008",
};

export default brand;
