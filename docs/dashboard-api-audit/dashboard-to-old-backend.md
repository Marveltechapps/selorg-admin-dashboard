# Dashboard → Old Backend

## Direct dependency

**Count: 0**

`selorgdashboard` does not configure or call `selorg-backend-v1.2` directly. Env points only at New Backend port 3333.

## Indirect dependency (New → Old)

**Count: 0**

No HTTP client/proxy from `selorg-service-development` to Old Backend was found. Legacy references in New Backend are **code ports**, not live calls.

## Historical equivalents

Old Backend still contains parallel route trees (admin, darkstore, warehouse, rider, finance, customer admin CMS, etc.) that historically served the same domains. These remain relevant as **migration reference / parity checklist**, not as live Dashboard dependencies.

| API ID | Dashboard path | Old Backend notes |
| --- | --- | --- |
| DASH-API-001 | `POST /api/v1/admin/auth/login` | YES — legacy admin auth |
| DASH-API-002 | `GET /api/v1/admin/analytics/realtime` | YES — legacy admin analytics |
| DASH-API-003 | `GET /api/v1/admin/orders` | YES |
| DASH-API-004 | `GET /api/v1/admin/orders/:id` | YES |
| DASH-API-005 | `GET /api/v1/admin/orders/:id/logs` | YES |
| DASH-API-006 | `PUT /api/v1/customer/orders/:id/update-status` | YES |
| DASH-API-007 | `POST /api/v1/admin/orders` | YES |
| DASH-API-008 | `POST /api/v1/admin/orders/:id/reassign-picker` | NO matching admin-orders route found (picker shift reassign is unrelated) |
| DASH-API-009 | `GET /api/v1/admin/products` | YES |
| DASH-API-010 | `POST /api/v1/admin/products` | YES |
| DASH-API-011 | `PUT /api/v1/admin/products/:id` | YES |
| DASH-API-012 | `DELETE /api/v1/admin/products/:id` | YES |
| DASH-API-013 | `POST /api/v1/admin/products/bulk-upload` | YES |
| DASH-API-014 | `GET /api/v1/admin/products/bulk-upload/template` | UNKNOWN — REQUIRES VERIFICATION |
| DASH-API-015 | `GET /api/v1/customer/admin/coupons` | YES |
| DASH-API-016 | `PUT /api/v1/customer/admin/coupons/:code` | YES |
| DASH-API-017 | `GET /api/v1/customer/banners` | YES |
| DASH-API-018 | `GET /api/v1/admin/analytics/revenue` | YES |
| DASH-API-019 | `GET /api/v1/customer/admin/categories/all` | YES |
| DASH-API-020 | `POST /api/v1/customer/admin/categories` | YES |
| DASH-API-021 | `PUT /api/v1/customer/admin/categories/:id` | YES |
| DASH-API-022 | `DELETE /api/v1/customer/admin/categories/:id` | YES |
| DASH-API-023 | `GET /api/v1/admin/customers` | YES |
| DASH-API-024 | `GET /api/v1/admin/customers/:id` | YES |
| DASH-API-025 | `POST /api/v1/admin/customers` | YES |
| DASH-API-026 | `PATCH /api/v1/admin/customers/:id` | YES |
| DASH-API-027 | `POST /api/v1/admin/customers/:id/wallet/credit` | YES |
| DASH-API-028 | `GET /api/v1/admin/support/tickets` | YES |
| DASH-API-029 | `POST /api/v1/admin/support/tickets/:id/notes` | YES |
| DASH-API-030 | `POST /api/v1/admin/support/tickets/:id/assign` | YES |
| DASH-API-031 | `PATCH /api/v1/admin/support/tickets/:id` | YES |
| DASH-API-032 | `GET /api/v1/customer/admin/cms/pages` | YES |
| DASH-API-033 | `PUT /api/v1/customer/admin/cms/pages/:id` | YES |
| DASH-API-034 | `GET /api/v1/customer/admin/cms/media` | YES |
| DASH-API-035 | `DELETE /api/v1/customer/admin/cms/media/:id` | YES |
| DASH-API-036 | `GET /api/v1/customer/admin/home/sections` | YES |
| DASH-API-037 | `PUT /api/v1/customer/admin/home/sections/:id` | YES |
| DASH-API-038 | `POST /api/v1/customer/admin/home/sections/reorder` | YES |
| DASH-API-039 | `GET /api/v1/darkstore/packing/queue` | YES |
| DASH-API-040 | `PATCH /api/v1/darkstore/orders/:id/bag-rack` | YES |
| DASH-API-041 | `GET /api/v1/customer/admin/merch/stores` | YES |
| DASH-API-042 | `GET /api/v1/darkstore/inventory/stock-levels` | YES |
| DASH-API-043 | `GET /api/v1/darkstore/inventory/shelves` | YES |
| DASH-API-044 | `POST /api/v1/darkstore/reports/export` | YES — darkstore reports |
| DASH-API-045 | `GET /api/v1/darkstore/reports/inventory` | YES |
| DASH-API-046 | `GET /api/v1/darkstore/reports/staff` | YES |
| DASH-API-047 | `GET /api/v1/darkstore/reports/compliance` | YES |
| DASH-API-048 | `GET /api/v1/darkstore/reports/export` | YES |
| DASH-API-049 | `GET /api/v1/darkstore/hsd/fleet` | YES |
| DASH-API-050 | `GET /api/v1/darkstore/hsd/logs` | YES |
| DASH-API-051 | `GET /api/v1/darkstore/utilities/audit-logs` | YES |
| DASH-API-052 | `GET /api/v1/admin/audit/logs` | YES |
| DASH-API-053 | `GET /api/v1/admin/fraud/alerts` | YES |
| DASH-API-054 | `PATCH /api/v1/admin/fraud/alerts/:id` | YES |
| DASH-API-055 | `GET /api/v1/rider/dispatch/map/riders` | YES |
| DASH-API-056 | `GET /api/v1/admin/riders` | YES |
| DASH-API-057 | `GET /api/v1/rider/fleet/summary` | YES |
| DASH-API-058 | `PATCH /api/v1/admin/riders/:id/status` | YES |
| DASH-API-059 | `GET /api/v1/admin/picker/pickers` | YES |
| DASH-API-060 | `PATCH /api/v1/admin/picker/pickers/:id/status` | YES |
| DASH-API-061 | `PATCH /api/v1/admin/picker/pickers/:id/assignment` | YES |
| DASH-API-062 | `GET /api/v1/admin/picker/shift-change-requests` | YES |
| DASH-API-063 | `POST /api/v1/admin/picker/shift-change-requests/:id/decision` | YES |
| DASH-API-064 | `GET /api/v1/admin/picker/approvals` | YES |
| DASH-API-065 | `POST /api/v1/admin/picker/approvals/:id/decision` | Missing on New Backend — implement decision route; legacy uses different picker approval shape |
| DASH-API-066 | `PATCH /api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id` | UNKNOWN — REQUIRES VERIFICATION |
| DASH-API-067 | `GET /api/v1/warehouse/staff/shifts` | YES |
| DASH-API-068 | `GET /api/v1/warehouse/staff/shifts/:id` | YES |
| DASH-API-069 | `POST /api/v1/warehouse/staff/shifts` | YES |
| DASH-API-070 | `PUT /api/v1/warehouse/staff/shifts/:id` | YES |
| DASH-API-071 | `GET /api/v1/admin/finance/rider-cash/payouts` | YES |
| DASH-API-072 | `GET /api/v1/admin/finance/picker-withdrawals` | YES |
| DASH-API-073 | `PATCH /api/v1/admin/finance/picker-withdrawals/:id` | YES |
| DASH-API-074 | `POST /api/v1/admin/finance/approvals/:id/decision` | YES |
| DASH-API-075 | `GET /api/v1/admin/finance/vendor-payments/payments` | YES |
| DASH-API-076 | `POST /api/v1/admin/finance/vendor-payments/payments/:id/advance` | YES |
| DASH-API-077 | `GET /api/v1/admin/finance/config/commission-slabs` | YES |
| DASH-API-078 | `GET /api/v1/warehouse/inbound/grns` | YES |
| DASH-API-079 | `POST /api/v1/warehouse/inbound/grns/:id/start` | YES |
| DASH-API-080 | `POST /api/v1/warehouse/inbound/grns/:id/discrepancy` | YES |
| DASH-API-081 | `POST /api/v1/warehouse/inbound/grns/:id/complete` | YES |
| DASH-API-082 | `POST /api/v1/warehouse/qc/inspections` | YES |
| DASH-API-083 | `GET /api/v1/darkstore/inbound/putaway` | YES |
| DASH-API-084 | `POST /api/v1/darkstore/inbound/putaway/:id/assign` | YES |
| DASH-API-085 | `POST /api/v1/darkstore/inbound/putaway/:id/complete` | YES |
| DASH-API-086 | `GET /api/v1/warehouse/transfers` | YES |
| DASH-API-087 | `PUT /api/v1/warehouse/transfers/:id/status` | YES |
| DASH-API-088 | `GET /api/v1/warehouse/inventory/items` | YES |
| DASH-API-089 | `GET /api/v1/warehouse/utilities/zones` | YES |
| DASH-API-090 | `GET /api/v1/admin/vendor/vendors` | YES |
| DASH-API-091 | `PATCH /api/v1/admin/vendor/vendors/:id/stage` | YES |
| DASH-API-092 | `GET /api/v1/admin/users` | YES |
| DASH-API-093 | `POST /api/v1/admin/users` | YES |
| DASH-API-094 | `PUT /api/v1/admin/users/:id` | YES |
| DASH-API-095 | `POST /api/v1/admin/users/verification/send-otp` | YES |
| DASH-API-096 | `POST /api/v1/admin/users/verification/verify-otp` | YES |
| DASH-API-097 | `GET /api/v1/admin/roles` | YES |
| DASH-API-098 | `GET /api/v1/admin/platform-config` | YES |
| DASH-API-099 | `PUT /api/v1/admin/platform-config/:id` | YES |
| DASH-API-100 | `GET /api/v1/admin/platform-config/workspace.:moduleId` | YES |
| DASH-API-101 | `GET /api/v1/admin/notifications/templates` | YES |
| DASH-API-102 | `PUT /api/v1/admin/notifications/templates/:id` | YES |
| DASH-API-103 | `GET /api/v1/admin/notifications/history` | YES |
| DASH-API-104 | `POST /api/v1/admin/notifications/history/:id/retry` | YES |
| DASH-API-105 | `GET /api/v1/admin/integrations/health` | YES |
| DASH-API-106 | `POST /api/v1/admin/integrations/:system/test` | YES |
| DASH-API-107 | `GET /api/v1/admin/app-settings` | YES |
| DASH-API-108 | `PUT /api/v1/admin/app-settings` | YES |
