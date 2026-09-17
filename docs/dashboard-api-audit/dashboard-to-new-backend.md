# Dashboard → New Backend

Base URL: `http://localhost:3333` (`VITE_API_URL`).

All Dashboard real services target New Backend path prefix `/api/v1/...`.

| API ID | Method | Dashboard path | New Backend | Status |
| --- | --- | --- | --- | --- |
| DASH-API-001 | POST | `/api/v1/admin/auth/login` | YES — admin.routes.ts authRouter POST /login | ACTIVE — NEW BACKEND |
| DASH-API-002 | GET | `/api/v1/admin/analytics/realtime` | YES — analytics.routes.ts GET /realtime | ACTIVE — NEW BACKEND |
| DASH-API-003 | GET | `/api/v1/admin/orders` | YES — admin.routes.ts GET /orders | ACTIVE — NEW BACKEND |
| DASH-API-004 | GET | `/api/v1/admin/orders/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-005 | GET | `/api/v1/admin/orders/:id/logs` | YES — GET /orders/:id/logs | ACTIVE — NEW BACKEND |
| DASH-API-006 | PUT | `/api/v1/customer/orders/:id/update-status` | YES — order.routes.ts | ACTIVE — NEW BACKEND |
| DASH-API-007 | POST | `/api/v1/admin/orders` | YES — placeOrderOnBehalf | ACTIVE — NEW BACKEND |
| DASH-API-008 | POST | `/api/v1/admin/orders/:id/reassign-picker` | NO — not found in selorg-service-development | NEW API REQUIRED |
| DASH-API-009 | GET | `/api/v1/admin/products` | YES — /api/v1/admin/products | ACTIVE — NEW BACKEND |
| DASH-API-010 | POST | `/api/v1/admin/products` | YES | ACTIVE — NEW BACKEND |
| DASH-API-011 | PUT | `/api/v1/admin/products/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-012 | DELETE | `/api/v1/admin/products/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-013 | POST | `/api/v1/admin/products/bulk-upload` | YES | ACTIVE — NEW BACKEND |
| DASH-API-014 | GET | `/api/v1/admin/products/bulk-upload/template` | YES — products.admin.routes.ts | ACTIVE — NEW BACKEND |
| DASH-API-015 | GET | `/api/v1/customer/admin/coupons` | YES | ACTIVE — NEW BACKEND |
| DASH-API-016 | PUT | `/api/v1/customer/admin/coupons/:code` | YES | ACTIVE — NEW BACKEND |
| DASH-API-017 | GET | `/api/v1/customer/banners` | YES | ACTIVE — NEW BACKEND |
| DASH-API-018 | GET | `/api/v1/admin/analytics/revenue` | YES — analytics GET /revenue | ACTIVE — NEW BACKEND |
| DASH-API-019 | GET | `/api/v1/customer/admin/categories/all` | YES | ACTIVE — NEW BACKEND |
| DASH-API-020 | POST | `/api/v1/customer/admin/categories` | YES | ACTIVE — NEW BACKEND |
| DASH-API-021 | PUT | `/api/v1/customer/admin/categories/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-022 | DELETE | `/api/v1/customer/admin/categories/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-023 | GET | `/api/v1/admin/customers` | YES | ACTIVE — NEW BACKEND |
| DASH-API-024 | GET | `/api/v1/admin/customers/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-025 | POST | `/api/v1/admin/customers` | YES | ACTIVE — NEW BACKEND |
| DASH-API-026 | PATCH | `/api/v1/admin/customers/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-027 | POST | `/api/v1/admin/customers/:id/wallet/credit` | YES | ACTIVE — NEW BACKEND |
| DASH-API-028 | GET | `/api/v1/admin/support/tickets` | YES | ACTIVE — NEW BACKEND |
| DASH-API-029 | POST | `/api/v1/admin/support/tickets/:id/notes` | YES | ACTIVE — NEW BACKEND |
| DASH-API-030 | POST | `/api/v1/admin/support/tickets/:id/assign` | YES | ACTIVE — NEW BACKEND |
| DASH-API-031 | PATCH | `/api/v1/admin/support/tickets/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-032 | GET | `/api/v1/customer/admin/cms/pages` | YES | ACTIVE — NEW BACKEND |
| DASH-API-033 | PUT | `/api/v1/customer/admin/cms/pages/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-034 | GET | `/api/v1/customer/admin/cms/media` | YES | ACTIVE — NEW BACKEND |
| DASH-API-035 | DELETE | `/api/v1/customer/admin/cms/media/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-036 | GET | `/api/v1/customer/admin/home/sections` | YES | ACTIVE — NEW BACKEND |
| DASH-API-037 | PUT | `/api/v1/customer/admin/home/sections/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-038 | POST | `/api/v1/customer/admin/home/sections/reorder` | YES — home.routes.ts | ACTIVE — NEW BACKEND |
| DASH-API-039 | GET | `/api/v1/darkstore/packing/queue` | YES | ACTIVE — NEW BACKEND |
| DASH-API-040 | PATCH | `/api/v1/darkstore/orders/:id/bag-rack` | YES | ACTIVE — NEW BACKEND |
| DASH-API-041 | GET | `/api/v1/customer/admin/merch/stores` | YES | ACTIVE — NEW BACKEND |
| DASH-API-042 | GET | `/api/v1/darkstore/inventory/stock-levels` | YES | ACTIVE — NEW BACKEND |
| DASH-API-043 | GET | `/api/v1/darkstore/inventory/shelves` | YES | ACTIVE — NEW BACKEND |
| DASH-API-044 | POST | `/api/v1/darkstore/reports/export` | PARTIAL — GET /reports/export and POST /analytics/export exist; POST /reports/export NOT found | UNKNOWN — VERIFY |
| DASH-API-045 | GET | `/api/v1/darkstore/reports/inventory` | YES | ACTIVE — NEW BACKEND |
| DASH-API-046 | GET | `/api/v1/darkstore/reports/staff` | YES | ACTIVE — NEW BACKEND |
| DASH-API-047 | GET | `/api/v1/darkstore/reports/compliance` | YES | ACTIVE — NEW BACKEND |
| DASH-API-048 | GET | `/api/v1/darkstore/reports/export` | YES — GET /reports/export | ACTIVE — NEW BACKEND |
| DASH-API-049 | GET | `/api/v1/darkstore/hsd/fleet` | YES | ACTIVE — NEW BACKEND |
| DASH-API-050 | GET | `/api/v1/darkstore/hsd/logs` | YES | ACTIVE — NEW BACKEND |
| DASH-API-051 | GET | `/api/v1/darkstore/utilities/audit-logs` | YES | ACTIVE — NEW BACKEND |
| DASH-API-052 | GET | `/api/v1/admin/audit/logs` | YES | ACTIVE — NEW BACKEND |
| DASH-API-053 | GET | `/api/v1/admin/fraud/alerts` | YES | ACTIVE — NEW BACKEND |
| DASH-API-054 | PATCH | `/api/v1/admin/fraud/alerts/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-055 | GET | `/api/v1/rider/dispatch/map/riders` | YES | ACTIVE — NEW BACKEND |
| DASH-API-056 | GET | `/api/v1/admin/riders` | YES | ACTIVE — NEW BACKEND |
| DASH-API-057 | GET | `/api/v1/rider/fleet/summary` | YES — verify exact path | ACTIVE — NEW BACKEND |
| DASH-API-058 | PATCH | `/api/v1/admin/riders/:id/status` | YES | ACTIVE — NEW BACKEND |
| DASH-API-059 | GET | `/api/v1/admin/picker/pickers` | YES | ACTIVE — NEW BACKEND |
| DASH-API-060 | PATCH | `/api/v1/admin/picker/pickers/:id/status` | YES | ACTIVE — NEW BACKEND |
| DASH-API-061 | PATCH | `/api/v1/admin/picker/pickers/:id/assignment` | YES | ACTIVE — NEW BACKEND |
| DASH-API-062 | GET | `/api/v1/admin/picker/shift-change-requests` | YES | ACTIVE — NEW BACKEND |
| DASH-API-063 | POST | `/api/v1/admin/picker/shift-change-requests/:id/decision` | YES | ACTIVE — NEW BACKEND |
| DASH-API-064 | GET | `/api/v1/admin/picker/approvals` | YES | ACTIVE — NEW BACKEND |
| DASH-API-065 | POST | `/api/v1/admin/picker/approvals/:id/decision` | NO — route missing (GET /approvals stub only) | NEW API REQUIRED |
| DASH-API-066 | PATCH | `/api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id` | PARTIAL — pathForKind patch; exact reviewer field support UNKNOWN | UNKNOWN — VERIFY |
| DASH-API-067 | GET | `/api/v1/warehouse/staff/shifts` | YES | ACTIVE — NEW BACKEND |
| DASH-API-068 | GET | `/api/v1/warehouse/staff/shifts/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-069 | POST | `/api/v1/warehouse/staff/shifts` | YES | ACTIVE — NEW BACKEND |
| DASH-API-070 | PUT | `/api/v1/warehouse/staff/shifts/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-071 | GET | `/api/v1/admin/finance/rider-cash/payouts` | YES | ACTIVE — NEW BACKEND |
| DASH-API-072 | GET | `/api/v1/admin/finance/picker-withdrawals` | YES | ACTIVE — NEW BACKEND |
| DASH-API-073 | PATCH | `/api/v1/admin/finance/picker-withdrawals/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-074 | POST | `/api/v1/admin/finance/approvals/:id/decision` | YES | ACTIVE — NEW BACKEND |
| DASH-API-075 | GET | `/api/v1/admin/finance/vendor-payments/payments` | YES | ACTIVE — NEW BACKEND |
| DASH-API-076 | POST | `/api/v1/admin/finance/vendor-payments/payments/:id/advance` | YES | ACTIVE — NEW BACKEND |
| DASH-API-077 | GET | `/api/v1/admin/finance/config/commission-slabs` | YES | ACTIVE — NEW BACKEND |
| DASH-API-078 | GET | `/api/v1/warehouse/inbound/grns` | YES | ACTIVE — NEW BACKEND |
| DASH-API-079 | POST | `/api/v1/warehouse/inbound/grns/:id/start` | YES | ACTIVE — NEW BACKEND |
| DASH-API-080 | POST | `/api/v1/warehouse/inbound/grns/:id/discrepancy` | YES | ACTIVE — NEW BACKEND |
| DASH-API-081 | POST | `/api/v1/warehouse/inbound/grns/:id/complete` | YES | ACTIVE — NEW BACKEND |
| DASH-API-082 | POST | `/api/v1/warehouse/qc/inspections` | YES | ACTIVE — NEW BACKEND |
| DASH-API-083 | GET | `/api/v1/darkstore/inbound/putaway` | YES | ACTIVE — NEW BACKEND |
| DASH-API-084 | POST | `/api/v1/darkstore/inbound/putaway/:id/assign` | YES | ACTIVE — NEW BACKEND |
| DASH-API-085 | POST | `/api/v1/darkstore/inbound/putaway/:id/complete` | YES | ACTIVE — NEW BACKEND |
| DASH-API-086 | GET | `/api/v1/warehouse/transfers` | YES — verify path vs inventory/transfers | ACTIVE — NEW BACKEND |
| DASH-API-087 | PUT | `/api/v1/warehouse/transfers/:id/status` | YES — verify exact mount | ACTIVE — NEW BACKEND |
| DASH-API-088 | GET | `/api/v1/warehouse/inventory/items` | YES | ACTIVE — NEW BACKEND |
| DASH-API-089 | GET | `/api/v1/warehouse/utilities/zones` | YES | ACTIVE — NEW BACKEND |
| DASH-API-090 | GET | `/api/v1/admin/vendor/vendors` | YES | ACTIVE — NEW BACKEND |
| DASH-API-091 | PATCH | `/api/v1/admin/vendor/vendors/:id/stage` | YES | ACTIVE — NEW BACKEND |
| DASH-API-092 | GET | `/api/v1/admin/users` | YES | ACTIVE — NEW BACKEND |
| DASH-API-093 | POST | `/api/v1/admin/users` | YES | ACTIVE — NEW BACKEND |
| DASH-API-094 | PUT | `/api/v1/admin/users/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-095 | POST | `/api/v1/admin/users/verification/send-otp` | YES | ACTIVE — NEW BACKEND |
| DASH-API-096 | POST | `/api/v1/admin/users/verification/verify-otp` | YES | ACTIVE — NEW BACKEND |
| DASH-API-097 | GET | `/api/v1/admin/roles` | YES | ACTIVE — NEW BACKEND |
| DASH-API-098 | GET | `/api/v1/admin/platform-config` | YES | ACTIVE — NEW BACKEND |
| DASH-API-099 | PUT | `/api/v1/admin/platform-config/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-100 | GET | `/api/v1/admin/platform-config/workspace.:moduleId` | YES — GET /platform-config/:key | ACTIVE — NEW BACKEND |
| DASH-API-101 | GET | `/api/v1/admin/notifications/templates` | YES | ACTIVE — NEW BACKEND |
| DASH-API-102 | PUT | `/api/v1/admin/notifications/templates/:id` | YES | ACTIVE — NEW BACKEND |
| DASH-API-103 | GET | `/api/v1/admin/notifications/history` | YES | ACTIVE — NEW BACKEND |
| DASH-API-104 | POST | `/api/v1/admin/notifications/history/:id/retry` | YES | ACTIVE — NEW BACKEND |
| DASH-API-105 | GET | `/api/v1/admin/integrations/health` | YES | ACTIVE — NEW BACKEND |
| DASH-API-106 | POST | `/api/v1/admin/integrations/:system/test` | YES | ACTIVE — NEW BACKEND |
| DASH-API-107 | GET | `/api/v1/admin/app-settings` | YES | ACTIVE — NEW BACKEND |
| DASH-API-108 | PUT | `/api/v1/admin/app-settings` | YES | ACTIVE — NEW BACKEND |

## Classification A — already on New Backend

104 APIs.

## Classification D — New Backend API required

- **DASH-API-008** `POST /api/v1/admin/orders/:id/reassign-picker` — NO — not found in selorg-service-development
- **DASH-API-065** `POST /api/v1/admin/picker/approvals/:id/decision` — NO — route missing (GET /approvals stub only)

## Classification unknowns

- **DASH-API-044** `POST /api/v1/darkstore/reports/export` — PARTIAL — GET /reports/export and POST /analytics/export exist; POST /reports/export NOT found
- **DASH-API-066** `PATCH /api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id` — PARTIAL — pathForKind patch; exact reviewer field support UNKNOWN
