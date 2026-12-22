import activeProfile from "@active-brand-profile";
import type { AdminBrandProfile } from "./types";

/** The brand this build was made for (APP_BRAND at build time). */
export const brand: AdminBrandProfile = activeProfile;

export type { AdminBrandProfile } from "./types";
