# New Backend — Dashboard-used endpoints

Mounts of interest (from `src/app.ts`): `/api/v1/admin`, `/api/v1/customer/*`, `/api/v1/warehouse`, `/api/v1/darkstore`, `/api/v1/rider`, `/api/v1/admin/finance`, `/api/v1/admin/vendor`, `/api/v1/admin/picker`, `/api/v1/admin/products`.

## Dashboard-used

| API ID | Method | Endpoint | New Backend notes | Old Backend dependency |
| --- | --- | --- | --- | --- |
| DASH-API-001 | POST | `/api/v1/admin/auth/login` | YES — admin.routes.ts authRouter POST /login | None (native) |
| DASH-API-002 | GET | `/api/v1/admin/analytics/realtime` | YES — analytics.routes.ts GET /realtime | None (native) |
| DASH-API-003 | GET | `/api/v1/admin/orders` | YES — admin.routes.ts GET /orders | None (native) |
| DASH-API-004 | GET | `/api/v1/admin/orders/:id` | YES | None (native) |
| DASH-API-005 | GET | `/api/v1/admin/orders/:id/logs` | YES — GET /orders/:id/logs | None (native) |
| DASH-API-006 | PUT | `/api/v1/customer/orders/:id/update-status` | YES — order.routes.ts | None (native) |
| DASH-API-007 | POST | `/api/v1/admin/orders` | YES — placeOrderOnBehalf | None (native) |
| DASH-API-008 | POST | `/api/v1/admin/orders/:id/reassign-picker` | NO — not found in selorg-service-development | None (native) |
| DASH-API-009 | GET | `/api/v1/admin/products` | YES — /api/v1/admin/products | None (native) |
| DASH-API-010 | POST | `/api/v1/admin/products` | YES | None (native) |
| DASH-API-011 | PUT | `/api/v1/admin/products/:id` | YES | None (native) |
| DASH-API-012 | DELETE | `/api/v1/admin/products/:id` | YES | None (native) |
| DASH-API-013 | POST | `/api/v1/admin/products/bulk-upload` | YES | None (native) |
| DASH-API-014 | GET | `/api/v1/admin/products/bulk-upload/template` | YES — products.admin.routes.ts | None (native) |
| DASH-API-015 | GET | `/api/v1/customer/admin/coupons` | YES | None (native) |
| DASH-API-016 | PUT | `/api/v1/customer/admin/coupons/:code` | YES | None (native) |
| DASH-API-017 | GET | `/api/v1/customer/banners` | YES | None (native) |
| DASH-API-018 | GET | `/api/v1/admin/analytics/revenue` | YES — analytics GET /revenue | None (native) |
| DASH-API-019 | GET | `/api/v1/customer/admin/categories/all` | YES | None (native) |
| DASH-API-020 | POST | `/api/v1/customer/admin/categories` | YES | None (native) |
| DASH-API-021 | PUT | `/api/v1/customer/admin/categories/:id` | YES | None (native) |
| DASH-API-022 | DELETE | `/api/v1/customer/admin/categories/:id` | YES | None (native) |
| DASH-API-023 | GET | `/api/v1/admin/customers` | YES | None (native) |
| DASH-API-024 | GET | `/api/v1/admin/customers/:id` | YES | None (native) |
| DASH-API-025 | POST | `/api/v1/admin/customers` | YES | None (native) |
| DASH-API-026 | PATCH | `/api/v1/admin/customers/:id` | YES | None (native) |
| DASH-API-027 | POST | `/api/v1/admin/customers/:id/wallet/credit` | YES | None (native) |
| DASH-API-028 | GET | `/api/v1/admin/support/tickets` | YES | None (native) |
| DASH-API-029 | POST | `/api/v1/admin/support/tickets/:id/notes` | YES | None (native) |
| DASH-API-030 | POST | `/api/v1/admin/support/tickets/:id/assign` | YES | None (native) |
| DASH-API-031 | PATCH | `/api/v1/admin/support/tickets/:id` | YES | None (native) |
| DASH-API-032 | GET | `/api/v1/customer/admin/cms/pages` | YES | None (native) |
| DASH-API-033 | PUT | `/api/v1/customer/admin/cms/pages/:id` | YES | None (native) |
| DASH-API-034 | GET | `/api/v1/customer/admin/cms/media` | YES | None (native) |
| DASH-API-035 | DELETE | `/api/v1/customer/admin/cms/media/:id` | YES | None (native) |
| DASH-API-036 | GET | `/api/v1/customer/admin/home/sections` | YES | None (native) |
| DASH-API-037 | PUT | `/api/v1/customer/admin/home/sections/:id` | YES | None (native) |
| DASH-API-038 | POST | `/api/v1/customer/admin/home/sections/reorder` | YES — home.routes.ts | None (native) |
| DASH-API-039 | GET | `/api/v1/darkstore/packing/queue` | YES | None (native) |
| DASH-API-040 | PATCH | `/api/v1/darkstore/orders/:id/bag-rack` | YES | None (native) |
| DASH-API-041 | GET | `/api/v1/customer/admin/merch/stores` | YES | None (native) |
| DASH-API-042 | GET | `/api/v1/darkstore/inventory/stock-levels` | YES | None (native) |
| DASH-API-043 | GET | `/api/v1/darkstore/inventory/shelves` | YES | None (native) |
| DASH-API-044 | POST | `/api/v1/darkstore/reports/export` | PARTIAL — GET /reports/export and POST /analytics/export exist; POST /reports/export NOT found | None (native) |
| DASH-API-045 | GET | `/api/v1/darkstore/reports/inventory` | YES | None (native) |
| DASH-API-046 | GET | `/api/v1/darkstore/reports/staff` | YES | None (native) |
| DASH-API-047 | GET | `/api/v1/darkstore/reports/compliance` | YES | None (native) |
| DASH-API-048 | GET | `/api/v1/darkstore/reports/export` | YES — GET /reports/export | None (native) |
| DASH-API-049 | GET | `/api/v1/darkstore/hsd/fleet` | YES | None (native) |
| DASH-API-050 | GET | `/api/v1/darkstore/hsd/logs` | YES | None (native) |
| DASH-API-051 | GET | `/api/v1/darkstore/utilities/audit-logs` | YES | None (native) |
| DASH-API-052 | GET | `/api/v1/admin/audit/logs` | YES | None (native) |
| DASH-API-053 | GET | `/api/v1/admin/fraud/alerts` | YES | None (native) |
| DASH-API-054 | PATCH | `/api/v1/admin/fraud/alerts/:id` | YES | None (native) |
| DASH-API-055 | GET | `/api/v1/rider/dispatch/map/riders` | YES | None (native) |
| DASH-API-056 | GET | `/api/v1/admin/riders` | YES | None (native) |
| DASH-API-057 | GET | `/api/v1/rider/fleet/summary` | YES — verify exact path | None (native) |
| DASH-API-058 | PATCH | `/api/v1/admin/riders/:id/status` | YES | None (native) |
| DASH-API-059 | GET | `/api/v1/admin/picker/pickers` | YES | None (native) |
| DASH-API-060 | PATCH | `/api/v1/admin/picker/pickers/:id/status` | YES | None (native) |
| DASH-API-061 | PATCH | `/api/v1/admin/picker/pickers/:id/assignment` | YES | None (native) |
| DASH-API-062 | GET | `/api/v1/admin/picker/shift-change-requests` | YES | None (native) |
| DASH-API-063 | POST | `/api/v1/admin/picker/shift-change-requests/:id/decision` | YES | None (native) |
| DASH-API-064 | GET | `/api/v1/admin/picker/approvals` | YES | None (native) |
| DASH-API-065 | POST | `/api/v1/admin/picker/approvals/:id/decision` | NO — missing (GET /approvals stub only) | None (native) |
| DASH-API-066 | PATCH | `/api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id` | PARTIAL — pathForKind patch; exact reviewer field support UNKNOWN | None (native) |
| DASH-API-067 | GET | `/api/v1/warehouse/staff/shifts` | YES | None (native) |
| DASH-API-068 | GET | `/api/v1/warehouse/staff/shifts/:id` | YES | None (native) |
| DASH-API-069 | POST | `/api/v1/warehouse/staff/shifts` | YES | None (native) |
| DASH-API-070 | PUT | `/api/v1/warehouse/staff/shifts/:id` | YES | None (native) |
| DASH-API-071 | GET | `/api/v1/admin/finance/rider-cash/payouts` | YES | None (native) |
| DASH-API-072 | GET | `/api/v1/admin/finance/picker-withdrawals` | YES | None (native) |
| DASH-API-073 | PATCH | `/api/v1/admin/finance/picker-withdrawals/:id` | YES | None (native) |
| DASH-API-074 | POST | `/api/v1/admin/finance/approvals/:id/decision` | YES | None (native) |
| DASH-API-075 | GET | `/api/v1/admin/finance/vendor-payments/payments` | YES | None (native) |
| DASH-API-076 | POST | `/api/v1/admin/finance/vendor-payments/payments/:id/advance` | YES | None (native) |
| DASH-API-077 | GET | `/api/v1/admin/finance/config/commission-slabs` | YES | None (native) |
| DASH-API-078 | GET | `/api/v1/warehouse/inbound/grns` | YES | None (native) |
| DASH-API-079 | POST | `/api/v1/warehouse/inbound/grns/:id/start` | YES | None (native) |
| DASH-API-080 | POST | `/api/v1/warehouse/inbound/grns/:id/discrepancy` | YES | None (native) |
| DASH-API-081 | POST | `/api/v1/warehouse/inbound/grns/:id/complete` | YES | None (native) |
| DASH-API-082 | POST | `/api/v1/warehouse/qc/inspections` | YES | None (native) |
| DASH-API-083 | GET | `/api/v1/darkstore/inbound/putaway` | YES | None (native) |
| DASH-API-084 | POST | `/api/v1/darkstore/inbound/putaway/:id/assign` | YES | None (native) |
| DASH-API-085 | POST | `/api/v1/darkstore/inbound/putaway/:id/complete` | YES | None (native) |
| DASH-API-086 | GET | `/api/v1/warehouse/transfers` | YES — verify path vs inventory/transfers | None (native) |
| DASH-API-087 | PUT | `/api/v1/warehouse/transfers/:id/status` | YES — verify exact mount | None (native) |
| DASH-API-088 | GET | `/api/v1/warehouse/inventory/items` | YES | None (native) |
| DASH-API-089 | GET | `/api/v1/warehouse/utilities/zones` | YES | None (native) |
| DASH-API-090 | GET | `/api/v1/admin/vendor/vendors` | YES | None (native) |
| DASH-API-091 | PATCH | `/api/v1/admin/vendor/vendors/:id/stage` | YES | None (native) |
| DASH-API-092 | GET | `/api/v1/admin/users` | YES | None (native) |
| DASH-API-093 | POST | `/api/v1/admin/users` | YES | None (native) |
| DASH-API-094 | PUT | `/api/v1/admin/users/:id` | YES | None (native) |
| DASH-API-095 | POST | `/api/v1/admin/users/verification/send-otp` | YES | None (native) |
| DASH-API-096 | POST | `/api/v1/admin/users/verification/verify-otp` | YES | None (native) |
| DASH-API-097 | GET | `/api/v1/admin/roles` | YES | None (native) |
| DASH-API-098 | GET | `/api/v1/admin/platform-config` | YES | None (native) |
| DASH-API-099 | PUT | `/api/v1/admin/platform-config/:id` | YES | None (native) |
| DASH-API-100 | GET | `/api/v1/admin/platform-config/workspace.:moduleId` | YES — GET /platform-config/:key | None (native) |
| DASH-API-101 | GET | `/api/v1/admin/notifications/templates` | YES | None (native) |
| DASH-API-102 | PUT | `/api/v1/admin/notifications/templates/:id` | YES | None (native) |
| DASH-API-103 | GET | `/api/v1/admin/notifications/history` | YES | None (native) |
| DASH-API-104 | POST | `/api/v1/admin/notifications/history/:id/retry` | YES | None (native) |
| DASH-API-105 | GET | `/api/v1/admin/integrations/health` | YES | None (native) |
| DASH-API-106 | POST | `/api/v1/admin/integrations/:system/test` | YES | None (native) |
| DASH-API-107 | GET | `/api/v1/admin/app-settings` | YES | None (native) |
| DASH-API-108 | PUT | `/api/v1/admin/app-settings` | YES | None (native) |

## Non-dashboard New Backend APIs (excluded from counts)

Large surface exists for customer mobile app, rider app, picker app, HHD, logistics, production, merch, payments, wallet, etc. Examples:

| Method | Endpoint prefix | Reason excluded |
| --- | --- | --- |
| * | `/api/v1/customer/auth` | Customer mobile |
| * | `/api/v1/customer/cart` | Customer mobile |
| * | `/api/v1/customer/payments` | Customer mobile |
| * | `/api/v1/rider/*` (non-dashboard) | Rider app (except map/fleet used by Dashboard) |
| * | `/api/v1/picker/*` | Picker app |
| * | `/api/v1/hhd/*` | Handheld devices |
| * | `/api/v1/production/*` | Production ops |
| * | `/api/v1/logistics/*` | Logistics |
| * | `/api/v1/merch/*` | Merch ops |
| * | `/api/payment` | Payment callbacks |

Full non-dashboard catalog is out of Dashboard scope; do not add to Dashboard totals.
