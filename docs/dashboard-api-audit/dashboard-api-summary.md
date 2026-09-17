# Dashboard API Summary

## Executive answers

1. **Dashboard total API call sites = 136**
2. **Dashboard total unique APIs = 108**
3. **Dashboard → New Backend = 104**
4. **Dashboard → Old Backend = 0**
5. **Dashboard → New Backend → Old Backend = 0**
6. **New Backend Dashboard APIs = 108** (exposed/attempted; 104 confirmed active; others missing/stub/verify)
7. **Dashboard APIs missing in New Backend = 2** (DASH-API-008, DASH-API-065)
8. **Dashboard APIs requiring migration = 0** (base-URL); actionable gaps = 2 missing + stubs + verify items
9. **New Backend APIs that can fully replace Old Backend calls = 104** (frontend already on New Backend)
10. **New Backend APIs that need to be newly implemented = 2** (+ stub fill-outs + verify)
11. **Dashboard-related Old Backend dependencies = 0** (live)
12. **Dashboard-related Old Backend dependencies that can be removed = 0** (already removed at HTTP layer)
    - Reference parity: **108** Dashboard APIs map to Old Backend domains (~70 exact, ~25 mismatch, ~13 missing) — see [old-backend-dashboard-api-totals.md](./old-backend-dashboard-api-totals.md)
13. **Dashboard unused API call sites = 3** — see [dashboard-unused-api-call-list.md](./dashboard-unused-api-call-list.md)
14. **Dashboard unused API endpoints = 1**

## Summary table

| # | Dashboard Module | Frontend API | Method | Current Backend | New Backend | Old Backend | Status | Action |
| - | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Authentication | `/api/v1/admin/auth/login` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 2 | Dashboard | `/api/v1/admin/analytics/realtime` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 3 | Orders | `/api/v1/admin/orders` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 4 | Orders | `/api/v1/admin/orders/:id` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 5 | Orders | `/api/v1/admin/orders/:id/logs` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 6 | Orders | `/api/v1/customer/orders/:id/update-status` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 7 | Orders | `/api/v1/admin/orders` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 8 | Darkstore / Picking | `/api/v1/admin/orders/:id/reassign-picker` | POST | New | Missing | Reference only | NEW API REQUIRED | Implement NB API |
| 9 | Catalog | `/api/v1/admin/products` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 10 | Catalog | `/api/v1/admin/products` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 11 | Catalog | `/api/v1/admin/products/:id` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 12 | Catalog | `/api/v1/admin/products/:id` | DELETE | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 13 | Catalog | `/api/v1/admin/products/bulk-upload` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 14 | Catalog | `/api/v1/admin/products/bulk-upload/template` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 15 | Catalog / Promotions | `/api/v1/customer/admin/coupons` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 16 | Catalog / Promotions | `/api/v1/customer/admin/coupons/:code` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 17 | Catalog / Promotions | `/api/v1/customer/banners` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 18 | Catalog / Promotions | `/api/v1/admin/analytics/revenue` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 19 | Categories | `/api/v1/customer/admin/categories/all` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 20 | Categories | `/api/v1/customer/admin/categories` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 21 | Categories | `/api/v1/customer/admin/categories/:id` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 22 | Categories | `/api/v1/customer/admin/categories/:id` | DELETE | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 23 | Commerce / Customers | `/api/v1/admin/customers` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 24 | Commerce / Customers | `/api/v1/admin/customers/:id` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 25 | Commerce / Customers | `/api/v1/admin/customers` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 26 | Commerce / Customers | `/api/v1/admin/customers/:id` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 27 | Commerce / Customers | `/api/v1/admin/customers/:id/wallet/credit` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 28 | Commerce / Support | `/api/v1/admin/support/tickets` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 29 | Commerce / Support | `/api/v1/admin/support/tickets/:id/notes` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 30 | Commerce / Support | `/api/v1/admin/support/tickets/:id/assign` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 31 | Commerce / Support | `/api/v1/admin/support/tickets/:id` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 32 | CMS | `/api/v1/customer/admin/cms/pages` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 33 | CMS | `/api/v1/customer/admin/cms/pages/:id` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 34 | CMS | `/api/v1/customer/admin/cms/media` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 35 | CMS | `/api/v1/customer/admin/cms/media/:id` | DELETE | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 36 | CMS | `/api/v1/customer/admin/home/sections` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 37 | CMS | `/api/v1/customer/admin/home/sections/:id` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 38 | CMS | `/api/v1/customer/admin/home/sections/reorder` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 39 | Darkstore | `/api/v1/darkstore/packing/queue` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 40 | Darkstore | `/api/v1/darkstore/orders/:id/bag-rack` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 41 | Darkstore | `/api/v1/customer/admin/merch/stores` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 42 | Darkstore | `/api/v1/darkstore/inventory/stock-levels` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 43 | Darkstore | `/api/v1/darkstore/inventory/shelves` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 44 | Darkstore / Reports | `/api/v1/darkstore/reports/export` | POST | New | Verify | Reference only | UNKNOWN — VERIFY | Verify contract |
| 45 | Darkstore / Reports | `/api/v1/darkstore/reports/inventory` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 46 | Darkstore / Reports | `/api/v1/darkstore/reports/staff` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 47 | Darkstore / Reports | `/api/v1/darkstore/reports/compliance` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 48 | Darkstore / Reports | `/api/v1/darkstore/reports/export` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 49 | Monitoring | `/api/v1/darkstore/hsd/fleet` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 50 | Monitoring | `/api/v1/darkstore/hsd/logs` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 51 | Monitoring | `/api/v1/darkstore/utilities/audit-logs` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 52 | Monitoring | `/api/v1/admin/audit/logs` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 53 | Monitoring | `/api/v1/admin/fraud/alerts` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 54 | Monitoring | `/api/v1/admin/fraud/alerts/:id` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 55 | Riders | `/api/v1/rider/dispatch/map/riders` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 56 | Riders | `/api/v1/admin/riders` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 57 | Riders | `/api/v1/rider/fleet/summary` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 58 | Riders / Approvals | `/api/v1/admin/riders/:id/status` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 59 | Workforce | `/api/v1/admin/picker/pickers` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 60 | Workforce | `/api/v1/admin/picker/pickers/:id/status` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 61 | Workforce | `/api/v1/admin/picker/pickers/:id/assignment` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 62 | Workforce | `/api/v1/admin/picker/shift-change-requests` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 63 | Workforce | `/api/v1/admin/picker/shift-change-requests/:id/decision` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 64 | Approvals | `/api/v1/admin/picker/approvals` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 65 | Approvals | `/api/v1/admin/picker/approvals/:id/decision` | POST | New | Missing | Reference only | NEW API REQUIRED | Implement NB API |
| 66 | Approvals | `/api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id` | PATCH | New | Verify | Reference only | UNKNOWN — VERIFY | Verify contract |
| 67 | Workforce / Shifts | `/api/v1/warehouse/staff/shifts` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 68 | Workforce / Shifts | `/api/v1/warehouse/staff/shifts/:id` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 69 | Workforce / Shifts | `/api/v1/warehouse/staff/shifts` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 70 | Workforce / Shifts | `/api/v1/warehouse/staff/shifts/:id` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 71 | Workforce / Earnings | `/api/v1/admin/finance/rider-cash/payouts` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 72 | Workforce / Earnings | `/api/v1/admin/finance/picker-withdrawals` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 73 | Workforce / Earnings | `/api/v1/admin/finance/picker-withdrawals/:id` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 74 | Workforce / Earnings | `/api/v1/admin/finance/approvals/:id/decision` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 75 | Workforce / Payouts | `/api/v1/admin/finance/vendor-payments/payments` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 76 | Workforce / Payouts | `/api/v1/admin/finance/vendor-payments/payments/:id/advance` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 77 | Earning Rules | `/api/v1/admin/finance/config/commission-slabs` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 78 | Warehouse | `/api/v1/warehouse/inbound/grns` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 79 | Warehouse | `/api/v1/warehouse/inbound/grns/:id/start` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 80 | Warehouse | `/api/v1/warehouse/inbound/grns/:id/discrepancy` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 81 | Warehouse | `/api/v1/warehouse/inbound/grns/:id/complete` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 82 | Warehouse | `/api/v1/warehouse/qc/inspections` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 83 | Warehouse | `/api/v1/darkstore/inbound/putaway` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 84 | Warehouse | `/api/v1/darkstore/inbound/putaway/:id/assign` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 85 | Warehouse | `/api/v1/darkstore/inbound/putaway/:id/complete` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 86 | Warehouse | `/api/v1/warehouse/transfers` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 87 | Warehouse | `/api/v1/warehouse/transfers/:id/status` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 88 | Warehouse | `/api/v1/warehouse/inventory/items` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 89 | Warehouse | `/api/v1/warehouse/utilities/zones` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 90 | Vendors | `/api/v1/admin/vendor/vendors` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 91 | Vendors | `/api/v1/admin/vendor/vendors/:id/stage` | PATCH | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 92 | System / Users | `/api/v1/admin/users` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 93 | System / Users | `/api/v1/admin/users` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 94 | System / Users | `/api/v1/admin/users/:id` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 95 | System / Users | `/api/v1/admin/users/verification/send-otp` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 96 | System / Users | `/api/v1/admin/users/verification/verify-otp` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 97 | Roles | `/api/v1/admin/roles` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 98 | System / Settings | `/api/v1/admin/platform-config` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 99 | System / Settings | `/api/v1/admin/platform-config/:id` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 100 | Workspace | `/api/v1/admin/platform-config/workspace.:moduleId` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 101 | Notifications | `/api/v1/admin/notifications/templates` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 102 | Notifications | `/api/v1/admin/notifications/templates/:id` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 103 | Notifications | `/api/v1/admin/notifications/history` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 104 | Notifications | `/api/v1/admin/notifications/history/:id/retry` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 105 | Integrations | `/api/v1/admin/integrations/health` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 106 | Integrations | `/api/v1/admin/integrations/:system/test` | POST | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 107 | Account | `/api/v1/admin/app-settings` | GET | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |
| 108 | Account | `/api/v1/admin/app-settings` | PUT | New | Yes | Reference only | ACTIVE — NEW BACKEND | None |

## Master contract table

| # | Module | API | Method | Call Sites | Current Backend | New Backend | Old Backend | Used? | Migration | Recommendation |
| - | --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| 1 | Authentication | DASH-API-001 `/api/v1/admin/auth/login` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 2 | Dashboard | DASH-API-002 `/api/v1/admin/analytics/realtime` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 3 | Orders | DASH-API-003 `/api/v1/admin/orders` | GET | 3 | New | Yes/Partial | Ref | Yes | No | Keep |
| 4 | Orders | DASH-API-004 `/api/v1/admin/orders/:id` | GET | 5 | New | Yes/Partial | Ref | Yes | No | Keep |
| 5 | Orders | DASH-API-005 `/api/v1/admin/orders/:id/logs` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 6 | Orders | DASH-API-006 `/api/v1/customer/orders/:id/update-status` | PUT | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 7 | Orders | DASH-API-007 `/api/v1/admin/orders` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 8 | Darkstore / Picking | DASH-API-008 `/api/v1/admin/orders/:id/reassign-picker` | POST | 1 | New | No | Ref | Yes | Yes/Verify | Implement |
| 9 | Catalog | DASH-API-009 `/api/v1/admin/products` | GET | 3 | New | Yes/Partial | Ref | Yes | No | Keep |
| 10 | Catalog | DASH-API-010 `/api/v1/admin/products` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 11 | Catalog | DASH-API-011 `/api/v1/admin/products/:id` | PUT | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 12 | Catalog | DASH-API-012 `/api/v1/admin/products/:id` | DELETE | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 13 | Catalog | DASH-API-013 `/api/v1/admin/products/bulk-upload` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 14 | Catalog | DASH-API-014 `/api/v1/admin/products/bulk-upload/template` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 15 | Catalog / Promotions | DASH-API-015 `/api/v1/customer/admin/coupons` | GET | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 16 | Catalog / Promotions | DASH-API-016 `/api/v1/customer/admin/coupons/:code` | PUT | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 17 | Catalog / Promotions | DASH-API-017 `/api/v1/customer/banners` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 18 | Catalog / Promotions | DASH-API-018 `/api/v1/admin/analytics/revenue` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 19 | Categories | DASH-API-019 `/api/v1/customer/admin/categories/all` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 20 | Categories | DASH-API-020 `/api/v1/customer/admin/categories` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 21 | Categories | DASH-API-021 `/api/v1/customer/admin/categories/:id` | PUT | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 22 | Categories | DASH-API-022 `/api/v1/customer/admin/categories/:id` | DELETE | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 23 | Commerce / Customers | DASH-API-023 `/api/v1/admin/customers` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 24 | Commerce / Customers | DASH-API-024 `/api/v1/admin/customers/:id` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 25 | Commerce / Customers | DASH-API-025 `/api/v1/admin/customers` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 26 | Commerce / Customers | DASH-API-026 `/api/v1/admin/customers/:id` | PATCH | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 27 | Commerce / Customers | DASH-API-027 `/api/v1/admin/customers/:id/wallet/credit` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 28 | Commerce / Support | DASH-API-028 `/api/v1/admin/support/tickets` | GET | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 29 | Commerce / Support | DASH-API-029 `/api/v1/admin/support/tickets/:id/notes` | POST | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 30 | Commerce / Support | DASH-API-030 `/api/v1/admin/support/tickets/:id/assign` | POST | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 31 | Commerce / Support | DASH-API-031 `/api/v1/admin/support/tickets/:id` | PATCH | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 32 | CMS | DASH-API-032 `/api/v1/customer/admin/cms/pages` | GET | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 33 | CMS | DASH-API-033 `/api/v1/customer/admin/cms/pages/:id` | PUT | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 34 | CMS | DASH-API-034 `/api/v1/customer/admin/cms/media` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 35 | CMS | DASH-API-035 `/api/v1/customer/admin/cms/media/:id` | DELETE | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 36 | CMS | DASH-API-036 `/api/v1/customer/admin/home/sections` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 37 | CMS | DASH-API-037 `/api/v1/customer/admin/home/sections/:id` | PUT | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 38 | CMS | DASH-API-038 `/api/v1/customer/admin/home/sections/reorder` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 39 | Darkstore | DASH-API-039 `/api/v1/darkstore/packing/queue` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 40 | Darkstore | DASH-API-040 `/api/v1/darkstore/orders/:id/bag-rack` | PATCH | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 41 | Darkstore | DASH-API-041 `/api/v1/customer/admin/merch/stores` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 42 | Darkstore | DASH-API-042 `/api/v1/darkstore/inventory/stock-levels` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 43 | Darkstore | DASH-API-043 `/api/v1/darkstore/inventory/shelves` | GET | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 44 | Darkstore / Reports | DASH-API-044 `/api/v1/darkstore/reports/export` | POST | 1 | New | No | Ref | Yes | Yes/Verify | Verify |
| 45 | Darkstore / Reports | DASH-API-045 `/api/v1/darkstore/reports/inventory` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 46 | Darkstore / Reports | DASH-API-046 `/api/v1/darkstore/reports/staff` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 47 | Darkstore / Reports | DASH-API-047 `/api/v1/darkstore/reports/compliance` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 48 | Darkstore / Reports | DASH-API-048 `/api/v1/darkstore/reports/export` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 49 | Monitoring | DASH-API-049 `/api/v1/darkstore/hsd/fleet` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 50 | Monitoring | DASH-API-050 `/api/v1/darkstore/hsd/logs` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 51 | Monitoring | DASH-API-051 `/api/v1/darkstore/utilities/audit-logs` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 52 | Monitoring | DASH-API-052 `/api/v1/admin/audit/logs` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 53 | Monitoring | DASH-API-053 `/api/v1/admin/fraud/alerts` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 54 | Monitoring | DASH-API-054 `/api/v1/admin/fraud/alerts/:id` | PATCH | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 55 | Riders | DASH-API-055 `/api/v1/rider/dispatch/map/riders` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 56 | Riders | DASH-API-056 `/api/v1/admin/riders` | GET | 3 | New | Yes/Partial | Ref | Yes | No | Keep |
| 57 | Riders | DASH-API-057 `/api/v1/rider/fleet/summary` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 58 | Riders / Approvals | DASH-API-058 `/api/v1/admin/riders/:id/status` | PATCH | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 59 | Workforce | DASH-API-059 `/api/v1/admin/picker/pickers` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 60 | Workforce | DASH-API-060 `/api/v1/admin/picker/pickers/:id/status` | PATCH | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 61 | Workforce | DASH-API-061 `/api/v1/admin/picker/pickers/:id/assignment` | PATCH | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 62 | Workforce | DASH-API-062 `/api/v1/admin/picker/shift-change-requests` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 63 | Workforce | DASH-API-063 `/api/v1/admin/picker/shift-change-requests/:id/decision` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 64 | Approvals | DASH-API-064 `/api/v1/admin/picker/approvals` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 65 | Approvals | DASH-API-065 `/api/v1/admin/picker/approvals/:id/decision` | POST | 1 | New | No | Ref | Yes | Yes | Implement |
| 66 | Approvals | DASH-API-066 `/api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id` | PATCH | 1 | New | No | Ref | Yes | Yes/Verify | Verify |
| 67 | Workforce / Shifts | DASH-API-067 `/api/v1/warehouse/staff/shifts` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 68 | Workforce / Shifts | DASH-API-068 `/api/v1/warehouse/staff/shifts/:id` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 69 | Workforce / Shifts | DASH-API-069 `/api/v1/warehouse/staff/shifts` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 70 | Workforce / Shifts | DASH-API-070 `/api/v1/warehouse/staff/shifts/:id` | PUT | 3 | New | Yes/Partial | Ref | Yes | No | Keep |
| 71 | Workforce / Earnings | DASH-API-071 `/api/v1/admin/finance/rider-cash/payouts` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 72 | Workforce / Earnings | DASH-API-072 `/api/v1/admin/finance/picker-withdrawals` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 73 | Workforce / Earnings | DASH-API-073 `/api/v1/admin/finance/picker-withdrawals/:id` | PATCH | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 74 | Workforce / Earnings | DASH-API-074 `/api/v1/admin/finance/approvals/:id/decision` | POST | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 75 | Workforce / Payouts | DASH-API-075 `/api/v1/admin/finance/vendor-payments/payments` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 76 | Workforce / Payouts | DASH-API-076 `/api/v1/admin/finance/vendor-payments/payments/:id/advance` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 77 | Earning Rules | DASH-API-077 `/api/v1/admin/finance/config/commission-slabs` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 78 | Warehouse | DASH-API-078 `/api/v1/warehouse/inbound/grns` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 79 | Warehouse | DASH-API-079 `/api/v1/warehouse/inbound/grns/:id/start` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 80 | Warehouse | DASH-API-080 `/api/v1/warehouse/inbound/grns/:id/discrepancy` | POST | 4 | New | Yes/Partial | Ref | Yes | No | Keep |
| 81 | Warehouse | DASH-API-081 `/api/v1/warehouse/inbound/grns/:id/complete` | POST | 2 | New | Yes/Partial | Ref | Yes | No | Keep |
| 82 | Warehouse | DASH-API-082 `/api/v1/warehouse/qc/inspections` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 83 | Warehouse | DASH-API-083 `/api/v1/darkstore/inbound/putaway` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 84 | Warehouse | DASH-API-084 `/api/v1/darkstore/inbound/putaway/:id/assign` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 85 | Warehouse | DASH-API-085 `/api/v1/darkstore/inbound/putaway/:id/complete` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 86 | Warehouse | DASH-API-086 `/api/v1/warehouse/transfers` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 87 | Warehouse | DASH-API-087 `/api/v1/warehouse/transfers/:id/status` | PUT | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 88 | Warehouse | DASH-API-088 `/api/v1/warehouse/inventory/items` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 89 | Warehouse | DASH-API-089 `/api/v1/warehouse/utilities/zones` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 90 | Vendors | DASH-API-090 `/api/v1/admin/vendor/vendors` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 91 | Vendors | DASH-API-091 `/api/v1/admin/vendor/vendors/:id/stage` | PATCH | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 92 | System / Users | DASH-API-092 `/api/v1/admin/users` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 93 | System / Users | DASH-API-093 `/api/v1/admin/users` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 94 | System / Users | DASH-API-094 `/api/v1/admin/users/:id` | PUT | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 95 | System / Users | DASH-API-095 `/api/v1/admin/users/verification/send-otp` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 96 | System / Users | DASH-API-096 `/api/v1/admin/users/verification/verify-otp` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 97 | Roles | DASH-API-097 `/api/v1/admin/roles` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 98 | System / Settings | DASH-API-098 `/api/v1/admin/platform-config` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 99 | System / Settings | DASH-API-099 `/api/v1/admin/platform-config/:id` | PUT | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 100 | Workspace | DASH-API-100 `/api/v1/admin/platform-config/workspace.:moduleId` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 101 | Notifications | DASH-API-101 `/api/v1/admin/notifications/templates` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 102 | Notifications | DASH-API-102 `/api/v1/admin/notifications/templates/:id` | PUT | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 103 | Notifications | DASH-API-103 `/api/v1/admin/notifications/history` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 104 | Notifications | DASH-API-104 `/api/v1/admin/notifications/history/:id/retry` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 105 | Integrations | DASH-API-105 `/api/v1/admin/integrations/health` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 106 | Integrations | DASH-API-106 `/api/v1/admin/integrations/:system/test` | POST | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 107 | Account | DASH-API-107 `/api/v1/admin/app-settings` | GET | 1 | New | Yes/Partial | Ref | Yes | No | Keep |
| 108 | Account | DASH-API-108 `/api/v1/admin/app-settings` | PUT | 1 | New | Yes/Partial | Ref | Yes | No | Keep |

## Counts table

| Metric | Count |
| --- | ---: |
| Dashboard API call sites | 136 |
| Dashboard unique APIs | 108 |
| Dashboard → New Backend | 104 |
| Dashboard → Old Backend | 0 |
| Dashboard → New → Old | 0 |
| Dashboard APIs missing in New Backend | 2 |
| Dashboard APIs requiring migration (base URL) | 0 |
| New Backend APIs used by Dashboard | 104 |
| New Backend → Old Backend dependencies required by Dashboard | 0 |
