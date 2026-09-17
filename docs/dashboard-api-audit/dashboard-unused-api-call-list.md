# Dashboard Unused API Call List

**Scope:** `selorgdashboard` only.  
**Also see:** [old-backend-dashboard-api-totals.md](./old-backend-dashboard-api-totals.md) (includes these unused counts next to Old Backend totals).

---

## Totals

| Metric | Count |
| --- | ---: |
| Unused API call sites | **3** |
| Unused unique endpoints | **1** |
| Live Dashboard → Old Backend from these | **0** (Dashboard never calls Old Backend) |

---

## Unused call site list

| # | Status | Service / Hook | File | Method | Endpoint | Why unused |
| - | --- | --- | --- | --- | --- | --- |
| 1 | `DASHBOARD UNUSED` (method) | `orderService.get` | `src/services/orders/orderService.real.ts` | GET | `/api/v1/admin/orders/:id` | No hook/page calls `get()`; same endpoint still used by `advanceStage` / picking |
| 2 | `DASHBOARD UNUSED` (hook) | `useUpdateProduct` → `catalogService.updateProduct` | `src/modules/catalog/hooks/useCatalog.ts` → `catalogService.real.ts` | PUT | `/api/v1/admin/products/:id` | Hook never imported by a page; `setPublished` still PUTs this path |
| 3 | `DASHBOARD UNUSED` (endpoint) | `useDeleteProduct` → `catalogService.deleteProduct` | `src/modules/catalog/hooks/useCatalog.ts` → `catalogService.real.ts` | DELETE | `/api/v1/admin/products/:id` | Hook never imported by a page — **no UI caller** |

---

## Unique unused endpoint

| Method | Endpoint | Notes |
| --- | --- | --- |
| DELETE | `/api/v1/admin/products/:id` | Only reached via unused `deleteProduct` / `useDeleteProduct` |

---

## Dead code (not counted as API call sites)

| Item | Location | Notes |
| --- | --- | --- |
| `ACTION_ROUTE` map | `orderService.real.ts` | Unused constant |
| `verifyOtp` / `resendOtp` (real) | `authService.real.ts` | No HTTP in real mode |
| Logout API | — | Local `removeToken` only; no `/auth/logout` call |

---

## Not unused (do not count)

| Item | Reason |
| --- | --- |
| Mock `*.mock.ts` services | Config (`VITE_USE_MOCKS`), not dead APIs |
| `rolesService.getKpis` | Client-side derive from `listRoles` — no extra HTTP |
| Shared support ticket endpoints | Used by both Commerce CX and Support modules |

---

## Recommendation

1. Remove or wire `useDeleteProduct` / `useUpdateProduct` / `orderService.get` to UI.
2. If delete product is not a product requirement, mark New Backend `DELETE /admin/products/:id` as Dashboard-unused (keep for other clients if any).
3. These unused items do **not** change Old Backend live totals (still **0**).
