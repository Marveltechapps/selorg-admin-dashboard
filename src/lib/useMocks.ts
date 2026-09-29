/**
 * Fixture data is never shown in the dashboard.
 * `VITE_USE_MOCKS` is ignored. Services that still export `*.mock.ts` are for unit tests only.
 */
const requested = import.meta.env["VITE_USE_MOCKS"] === "true";

/** The dashboard never renders fixture data. Real APIs are the only source. */
export const USE_MOCKS: boolean = false;

if (requested) {
  console.error(
    "[selorg-admin] VITE_USE_MOCKS=true was ignored. The dashboard uses live APIs only."
  );
}
