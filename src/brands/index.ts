import type { Brand } from "./types";
// Resolved by vite.config.ts / vitest.config.ts to src/brands/<BRAND>/index.ts.
import active from "@brand/active";

export const brand: Brand = active;
