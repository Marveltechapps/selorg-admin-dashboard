/**
 * Everything the console shows that differs per brand. Colours live in each brand's
 * `theme.css` (CSS custom properties); `chartPrimary` is only for values computed in TS.
 * Empty string means "not provided" and the UI hides or falls back.
 */
export interface Brand {
  key: string;
  /** Shown in the sidebar, login page and UI copy. */
  name: string;
  /** Browser tab title. */
  consoleTitle: string;
  /** Square logo under /public. */
  logo: string;
  /** Sidebar line under the name. */
  sidebarSub: string;
  /** Login page line under the name. */
  loginSub: string;
  /** Example addresses in email fields. */
  emailPlaceholders: { login: string; user: string };
  /** Storefront host shown in the home page builder's browser preview. */
  storefrontHost: string;
  /** The brand fill colour for charts and KPI tiles drawn from TS. */
  chartPrimary: string;
}
