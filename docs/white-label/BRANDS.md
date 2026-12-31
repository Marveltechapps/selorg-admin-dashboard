# White-label brands (admin dashboard)

One codebase builds two separate admin consoles: **Selorg** (the default) and
**Sodakku**. The brand is fixed at build time by the `APP_BRAND` environment
variable of the build machine. It is never chosen from anything a browser
sends: no header, query string or cookie can change it.

| | Selorg | Sodakku |
|---|---|---|
| Select | `APP_BRAND` unset (or `selorg`) | `APP_BRAND=sodakku`, through the `:sodakku` scripts |
| Env | Vite's normal `.env`, `.env.local`, `.env.[mode]` (unchanged) | `.env.sodakku` only (template: `.env.sodakku.example`) |
| Public files (logo, favicons) | `public/` (unchanged) | `brand/sodakku/public/` |
| Page title | `Selorg Admin` (in `index.html`) | `Sodakku Admin` (set at build) |
| Profile | `src/brand/profiles/selorg.ts` | `src/brand/profiles/sodakku.ts` |
| Theme | defaults in `src/styles/tokens.css` | `src/brand/theme/sodakku.css` |

An unknown `APP_BRAND` value stops Vite.

## Commands

```bash
# Selorg: exactly as before
npm run dev
npm run build
npm run preview
npm test

# Sodakku
npm run dev:sodakku
npm run build:sodakku
npm run build:sodakku:preview
npm run preview:sodakku
npm run test:sodakku
```

`build:sodakku` is refused while `pendingApprovals` has entries.
`build:sodakku:preview` is for testing and hosting setup before sign-off: it
skips only that check, prints a warning, and writes to `dist-sodakku-preview/`
instead of `dist/`. Do not release it as production. To serve it locally, run
`npm run preview:sodakku -- --outDir dist-sodakku-preview`.

## Env isolation (`brand.config.mjs` → `prepareBrandEnv`, called from `vite.config.ts`)

A Sodakku run:

- sets Vite's `envDir: false`, so **no** `.env*` file is loaded. Selorg's
  `.env` and `.env.local` can't reach the bundle;
- reads its `VITE_*` values only from `.env.sodakku`, and refuses a `VITE_*`
  variable set anywhere else, such as the shell or CI;
- refuses any value that points at a Selorg host (`*.selorg.com`, `*.selorg.in`,
  `*.selorg.internal`) or is identical to a Selorg env value (localhost URLs
  for local development are allowed);
- refuses `vite build` unless `VITE_API_URL` is set, uses `https`, and is not
  the placeholder.

If you change `.env.sodakku` while `dev:sodakku` is running, restart it.

The session cookie is `SameSite=Strict`, so the Sodakku dashboard must be served
on the same site as the Sodakku API, just as Selorg's is with its API.

## How brand values reach the code

`brand.config.mjs` maps two import aliases to the active brand's files:

| Alias | Selorg | Sodakku |
|---|---|---|
| `@active-brand-profile` | `src/brand/profiles/selorg.ts` | `src/brand/profiles/sodakku.ts` |
| `@active-brand-theme` | `src/brand/theme/selorg.css` (empty) | `src/brand/theme/sodakku.css` |

Components read `brand` from `@/brand` (name, console title, logo URL, wallet
name, download-file prefix, sample emails, storefront domain). They never read
`APP_BRAND`.

## Theme

`src/styles/tokens.css` holds the Selorg values. The new roles default to
Selorg's existing colours, so Selorg looks the same.

| Variable | Selorg | Sodakku (light / dark) | Used for |
|---|---|---|---|
| `--brand` | #1e8e43 / #37b061 | #A12702 / #E86B45 | links, active chips, chart bars, brand panels (white text on it) |
| `--bsoft` | #e8f5ec / #14301f | #FDF7C2 / #3A1610 | active nav item, soft highlights |
| `--brand-dark` | #166f35 | #7A1D01 / #D44A2C | link hover |
| `--cta` / `--cta-hover` | = `--brand` | #F3E008 / #E3D000 | main action buttons |
| `--on-cta` | #fff | #A12702 / #A12702 | text on main action buttons |
| `--brand-glow` | rgba(30,142,67,.3) | red glow | primary button hover shadow |

Use `var(--cta)` with `var(--on-cta)` for a main action button. Yellow needs
red text, so don't pair `var(--brand)` with `#fff` for a new button. Status
colours (success, warning, danger) are not brand colours and stay as they are.

## Not renamed (on purpose)

- Storage keys `selorg-admin-session`, `selorg-auth-notice`,
  `selorg-admin-notices`, `selorg-admin-ui`, and the API sentinel
  `no-email@selorg.internal`. These follow the Phase 2 rule: identifiers are
  not renamed.
- Design-reference fixture rows in `src/services/workspace/data/`. They feed a
  module-id list and are never rendered.
- Code comments that name `selorg-service` or the design reference file.

`src/brand/__tests__/sodakkuIsolation.test.ts` fails if any other `Selorg` text
appears in `src/`.

## Changing Sodakku values

- **API**: `VITE_API_URL` in `.env.sodakku`. Never commit that file.
- **Names, sample emails, storefront domain**: `src/brand/profiles/sodakku.ts`.
  Remove the item from `pendingApprovals` when it is approved.
- **Logo and favicons**: replace the files in `brand/sodakku/public/` with the
  same names. `brand/sodakku/source/` keeps the original artwork.
- Run `npm run test:sodakku` and `npm test` after any change.
