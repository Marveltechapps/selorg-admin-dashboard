# Dashboard Unused APIs

**Dedicated list:** [dashboard-unused-api-call-list.md](./dashboard-unused-api-call-list.md)  
**With Old Backend totals:** [old-backend-dashboard-api-totals.md](./old-backend-dashboard-api-totals.md)

## Unused HTTP call sites

| # | Service / Hook | Method | Endpoint | Status | Notes |
| - | --- | --- | --- | --- | --- |
| 1 | `orderService.get` | GET | `/api/v1/admin/orders/:id` | **DASHBOARD UNUSED** (method) | Endpoint still used by `advanceStage` / picking refresh — only the standalone `get()` export is uncalled |
| 2 | `useUpdateProduct` → `catalogService.updateProduct` | PUT | `/api/v1/admin/products/:id` | **DASHBOARD UNUSED** (hook) | Same path still hit by `setPublished` |
| 3 | `useDeleteProduct` → `catalogService.deleteProduct` | DELETE | `/api/v1/admin/products/:id` | **DASHBOARD UNUSED** | No page imports the hook |

**Dashboard unused API call sites:** 3  
**Dashboard unused API endpoints:** 1 (`DELETE /api/v1/admin/products/:id` — no live UI caller)

## Dead non-HTTP code (not counted)

- `ACTION_ROUTE` map in `orderService.real.ts` — unused constant
- Real-mode auth OTP (`verifyOtp` / `resendOtp`) — no HTTP; local/mock only
- Logout — local token clear only; no `/auth/logout` call

## Notes

1. **Mock mode** (`VITE_USE_MOCKS=true`): all `*.real.ts` HTTP calls are bypassed.
2. **`rolesService.getKpis`**: derives KPIs client-side from `listRoles` — no extra HTTP endpoint.
3. Commerce CX tickets and Support tickets share the same support-ticket endpoints (duplicate callers, not unused).
