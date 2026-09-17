# Old Backend — Dashboard-Related API Call Totals

**Repository:** `C:\Users\lmbac\Desktop\Selorg Webapp\selorg-backend-v1.2`  
**Scope:** APIs related to `selorgdashboard` only (not mobile / picker app / HHD / production).

---

## Executive totals

| Metric | Count | Meaning |
| --- | ---: | --- |
| **Dashboard → Old Backend (live HTTP call sites)** | **0** | `selorgdashboard` does not call Old Backend |
| **Dashboard → New Backend → Old Backend (live)** | **0** | New Backend does not proxy to Old Backend |
| **Dashboard unique APIs (frontend inventory)** | **108** | From Dashboard audit (`DASH-API-001`…`108`) |
| **Of those with Old Backend historical relevance** | **108** | Same domains exist (or partially) in Old Backend as reference |
| **Exact path match on Old Backend** | **~70** | Same `/api/v1/...` path Dashboard expects |
| **Path / prefix mismatch on Old Backend** | **~25** | Same feature, different mount (see below) |
| **Missing / no clear Old Backend equivalent** | **~13** | e.g. reassign-picker, some admin products/finance shapes |
| **Dashboard unused FE call sites** | **3** | See unused list below |
| **Dashboard unused unique endpoints** | **1** | `DELETE /api/v1/admin/products/:id` |

### How to read these numbers

```text
Live runtime:
  Dashboard ──X──► Old Backend     = 0 call sites
  Dashboard ──► New Backend ──X──► Old Backend = 0 hops

Reference / parity only:
  Dashboard API inventory (108)
        │
        ▼
  Old Backend route surface that covers the same modules
```

**Do not mix** full Old Backend route inventory (customer mobile, picker app, HHD, production, etc.) into these Dashboard totals.

---

## Live connection status

| Connection | Count | Status |
| --- | ---: | --- |
| Dashboard → Old Backend | 0 | Not configured (`VITE_API_URL` → New Backend `:3333`) |
| New Backend → Old Backend | 0 | Native Mongo rewrite; no HTTP proxy |

---

## Old Backend mounts that relate to Dashboard domains

| Mount prefix | Old Backend area | Dashboard modules covered |
| --- | --- | --- |
| `/api/v1/admin` | `src/admin` | Auth, users, roles, customers, support, fraud, notifications, integrations, analytics, platform-config, app-settings, audit, riders master, picker ops |
| `/api/v1/customer/admin/*` | `src/customer-backend` | Categories, CMS, home sections, coupons, products (legacy location), merch stores |
| `/api/v1/darkstore` | `src/darkstore` | Packing, putaway, shelves, stock, HSD, reports, audit logs |
| `/api/v1/warehouse` | `src/warehouse` | GRN, transfers, staff shifts, inventory, zones, QC |
| `/api/v1/finance` | `src/finance` | Earnings, payouts, commission slabs, approvals (**not** under `/admin/finance`) |
| `/api/v1/vendor` | `src/vendor` | Vendors (**not** under `/admin/vendor`) |
| `/api/v1/rider` | `src/rider` | Fleet summary, dispatch map (path may differ) |

---

## Path match summary vs Dashboard expectations

| Category | Approx. count | Examples |
| --- | ---: | --- |
| Exact / near-exact | ~70 | `/api/v1/admin/auth/login`, `/admin/customers`, `/admin/support/tickets`, `/admin/fraud/alerts`, `/warehouse/*`, `/darkstore/*` (many) |
| Prefix mismatch | ~25 | Dashboard `/api/v1/admin/finance/*` → Old `/api/v1/finance/*`; Dashboard `/api/v1/admin/vendor/*` → Old `/api/v1/vendor/*`; Dashboard `/api/v1/admin/products` → Old `/api/v1/customer/admin/products` |
| Path shape mismatch | ~8 | Riders status (`.../status` vs `PATCH .../:id`); dispatch `map/riders` vs `map-data/riders`; categories `/all`; reports POST vs GET |
| Missing on Old (for Dashboard path) | ~13 | `/api/v1/admin/orders` (use darkstore/warehouse orders); `/admin/orders/:id/reassign-picker`; some bulk-upload admin product paths |

---

## Counts by Dashboard module (Old Backend relevance)

| Dashboard module | Unique Dashboard APIs (approx.) | Live calls to Old Backend | Old Backend status |
| --- | ---: | ---: | --- |
| Authentication | 1 | 0 | Exact login path exists |
| Dashboard / Analytics | 2 | 0 | Exact under `/admin/analytics` |
| Orders | 6 | 0 | **Mismatch** — no `/admin/orders` on Old |
| Catalog / Products | 6 | 0 | **Mismatch** — products under `/customer/admin/products` |
| Promotions | 4 | 0 | Coupons/banners under customer admin |
| Categories | 4 | 0 | Mostly exact; `/all` may differ |
| Commerce / Customers | 5 | 0 | Exact admin customers |
| Support / CX | 4 | 0 | Exact admin support tickets |
| CMS | 7 | 0 | Exact customer admin CMS/home |
| Darkstore | 10 | 0 | Exact darkstore mounts |
| Monitoring | 6 | 0 | Exact / near-exact |
| Riders | 4 | 0 | Exact list; some path deltas |
| Workforce / Approvals | 12 | 0 | Admin picker + finance (prefix!) |
| Warehouse | 12 | 0 | Exact warehouse mounts |
| Vendors | 2 | 0 | **Mismatch** — `/vendor` not `/admin/vendor` |
| System / Roles / Settings | 9 | 0 | Exact admin users/roles/config |
| Notifications / Integrations / Account | 8 | 0 | Exact under admin |
| Reports | 5 | 0 | Darkstore reports (POST vs GET verify) |
| **TOTAL** | **108** | **0** | Reference only |

---

## Unused Dashboard API call list

These are **Dashboard frontend** unused call sites. They are listed here because they are part of the Dashboard API inventory and would never produce Old Backend traffic either (Dashboard does not call Old Backend at all).

| # | API ID (if assigned) | Service / Hook | Method | Endpoint | Unused type | Notes |
| - | --- | --- | --- | --- | --- | --- |
| 1 | DASH-API-004 (method only) | `orderService.get` | GET | `/api/v1/admin/orders/:id` | Unused **method** | Endpoint still used by stage advance / picking refresh |
| 2 | DASH-API-011 (hook only) | `useUpdateProduct` → `updateProduct` | PUT | `/api/v1/admin/products/:id` | Unused **hook** | Same path still used by `setPublished` |
| 3 | DASH-API-012 | `useDeleteProduct` → `deleteProduct` | DELETE | `/api/v1/admin/products/:id` | Unused **endpoint from UI** | No page imports the hook |

### Unused totals

| Metric | Count |
| --- | ---: |
| Unused Dashboard API call sites | **3** |
| Unused unique endpoints (no UI caller) | **1** |
| Dead non-HTTP code (not in API totals) | `ACTION_ROUTE` map; real-mode OTP no-ops; local-only logout |

Full detail: [dashboard-unused-apis.md](./dashboard-unused-apis.md)

---

## Old Backend APIs excluded from Dashboard totals

| Area | Reason excluded |
| --- | --- |
| `/api/v1/customer/*` (non-admin) | Customer mobile app |
| `/api/v1/picker/*` | Picker mobile app |
| `/api/v1/hhd/*` | Handheld devices |
| `/api/v1/production/*` | Production plant |
| `/api/v1/logistics/*` | Logistics / Porter |
| Rider mobile `/api/signin`, `/ws`, etc. | Rider app |
| `/api/payment` | Payment gateway callbacks |

---

## Terminal summary (Old Backend × Dashboard)

```text
====================================================
OLD BACKEND — DASHBOARD-RELATED TOTALS
====================================================

Repo: selorg-backend-v1.2

LIVE:
  Dashboard → Old Backend call sites     : 0
  Dashboard → New → Old hops             : 0

REFERENCE (parity with Dashboard inventory):
  Dashboard unique APIs                  : 108
  Exact / near-exact Old paths           : ~70
  Path / prefix mismatches               : ~25
  Missing / unclear Old equivalents      : ~13

UNUSED (Dashboard frontend):
  Unused call sites                      : 3
  Unused unique endpoints                : 1

CONCLUSION:
  Old Backend is NOT in the live Dashboard path.
  Totals above are for migration reference only.
====================================================
```
