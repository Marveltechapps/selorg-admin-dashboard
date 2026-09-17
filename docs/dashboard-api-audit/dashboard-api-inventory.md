# Dashboard API Inventory

## Modules present in `selorgdashboard`

Authentication, Dashboard/Home, Orders, Catalog, Promotions, Categories, Commerce (Customers + CX Support), CMS (Content, Media, Home Builder, Calendar), Darkstore (Stores, Inventory, Racks, Picking, Bags), Warehouse (Receiving/GRN, Putaway, Transfers, Inventory, Hierarchy), Riders, Workforce (Directory, Shifts, Roster, Earnings, Payouts), Approvals, Earning Rules, Vendors, Support tickets, Monitoring (Scanner, Scan History, Audit, Exceptions), Notifications, Integrations, System (Users, Roles, Settings, Reports), Account, Workspace placeholders.

## HTTP stack

- Client: native `fetch` via `src/lib/apiClient.ts`
- Data: TanStack React Query hooks in `src/modules/**/hooks`
- Base URL: `VITE_API_BASE_URL` || `VITE_API_URL` || `http://localhost:3333`
- Auth header: `Authorization: Bearer <selorg-admin-token>`
- Mocks: `VITE_USE_MOCKS=true` swaps `*.real.ts` for `*.mock.ts` (no HTTP)

## Trace pattern

```
Page → Hook → *Service (index mock/real) → api.get/post/... → /api/v1/...
```

## Unique APIs

| API ID | Module | Method | Endpoint | Call sites | Status |
| --- | --- | --- | --- | ---: | --- |
| DASH-API-001 | Authentication | POST | `/api/v1/admin/auth/login` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-002 | Dashboard | GET | `/api/v1/admin/analytics/realtime` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-003 | Orders | GET | `/api/v1/admin/orders` | 3 | ACTIVE — NEW BACKEND |
| DASH-API-004 | Orders | GET | `/api/v1/admin/orders/:id` | 5 | ACTIVE — NEW BACKEND |
| DASH-API-005 | Orders | GET | `/api/v1/admin/orders/:id/logs` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-006 | Orders | PUT | `/api/v1/customer/orders/:id/update-status` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-007 | Orders | POST | `/api/v1/admin/orders` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-008 | Darkstore / Picking | POST | `/api/v1/admin/orders/:id/reassign-picker` | 1 | NEW API REQUIRED |
| DASH-API-009 | Catalog | GET | `/api/v1/admin/products` | 3 | ACTIVE — NEW BACKEND |
| DASH-API-010 | Catalog | POST | `/api/v1/admin/products` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-011 | Catalog | PUT | `/api/v1/admin/products/:id` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-012 | Catalog | DELETE | `/api/v1/admin/products/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-013 | Catalog | POST | `/api/v1/admin/products/bulk-upload` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-014 | Catalog | GET | `/api/v1/admin/products/bulk-upload/template` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-015 | Catalog / Promotions | GET | `/api/v1/customer/admin/coupons` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-016 | Catalog / Promotions | PUT | `/api/v1/customer/admin/coupons/:code` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-017 | Catalog / Promotions | GET | `/api/v1/customer/banners` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-018 | Catalog / Promotions | GET | `/api/v1/admin/analytics/revenue` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-019 | Categories | GET | `/api/v1/customer/admin/categories/all` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-020 | Categories | POST | `/api/v1/customer/admin/categories` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-021 | Categories | PUT | `/api/v1/customer/admin/categories/:id` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-022 | Categories | DELETE | `/api/v1/customer/admin/categories/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-023 | Commerce / Customers | GET | `/api/v1/admin/customers` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-024 | Commerce / Customers | GET | `/api/v1/admin/customers/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-025 | Commerce / Customers | POST | `/api/v1/admin/customers` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-026 | Commerce / Customers | PATCH | `/api/v1/admin/customers/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-027 | Commerce / Customers | POST | `/api/v1/admin/customers/:id/wallet/credit` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-028 | Commerce / Support | GET | `/api/v1/admin/support/tickets` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-029 | Commerce / Support | POST | `/api/v1/admin/support/tickets/:id/notes` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-030 | Commerce / Support | POST | `/api/v1/admin/support/tickets/:id/assign` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-031 | Commerce / Support | PATCH | `/api/v1/admin/support/tickets/:id` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-032 | CMS | GET | `/api/v1/customer/admin/cms/pages` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-033 | CMS | PUT | `/api/v1/customer/admin/cms/pages/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-034 | CMS | GET | `/api/v1/customer/admin/cms/media` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-035 | CMS | DELETE | `/api/v1/customer/admin/cms/media/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-036 | CMS | GET | `/api/v1/customer/admin/home/sections` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-037 | CMS | PUT | `/api/v1/customer/admin/home/sections/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-038 | CMS | POST | `/api/v1/customer/admin/home/sections/reorder` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-039 | Darkstore | GET | `/api/v1/darkstore/packing/queue` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-040 | Darkstore | PATCH | `/api/v1/darkstore/orders/:id/bag-rack` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-041 | Darkstore | GET | `/api/v1/customer/admin/merch/stores` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-042 | Darkstore | GET | `/api/v1/darkstore/inventory/stock-levels` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-043 | Darkstore | GET | `/api/v1/darkstore/inventory/shelves` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-044 | Darkstore / Reports | POST | `/api/v1/darkstore/reports/export` | 1 | UNKNOWN — VERIFY |
| DASH-API-045 | Darkstore / Reports | GET | `/api/v1/darkstore/reports/inventory` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-046 | Darkstore / Reports | GET | `/api/v1/darkstore/reports/staff` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-047 | Darkstore / Reports | GET | `/api/v1/darkstore/reports/compliance` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-048 | Darkstore / Reports | GET | `/api/v1/darkstore/reports/export` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-049 | Monitoring | GET | `/api/v1/darkstore/hsd/fleet` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-050 | Monitoring | GET | `/api/v1/darkstore/hsd/logs` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-051 | Monitoring | GET | `/api/v1/darkstore/utilities/audit-logs` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-052 | Monitoring | GET | `/api/v1/admin/audit/logs` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-053 | Monitoring | GET | `/api/v1/admin/fraud/alerts` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-054 | Monitoring | PATCH | `/api/v1/admin/fraud/alerts/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-055 | Riders | GET | `/api/v1/rider/dispatch/map/riders` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-056 | Riders | GET | `/api/v1/admin/riders` | 3 | ACTIVE — NEW BACKEND |
| DASH-API-057 | Riders | GET | `/api/v1/rider/fleet/summary` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-058 | Riders / Approvals | PATCH | `/api/v1/admin/riders/:id/status` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-059 | Workforce | GET | `/api/v1/admin/picker/pickers` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-060 | Workforce | PATCH | `/api/v1/admin/picker/pickers/:id/status` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-061 | Workforce | PATCH | `/api/v1/admin/picker/pickers/:id/assignment` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-062 | Workforce | GET | `/api/v1/admin/picker/shift-change-requests` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-063 | Workforce | POST | `/api/v1/admin/picker/shift-change-requests/:id/decision` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-064 | Approvals | GET | `/api/v1/admin/picker/approvals` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-065 | Approvals | POST | `/api/v1/admin/picker/approvals/:id/decision` | 1 | NEW API REQUIRED |
| DASH-API-066 | Approvals | PATCH | `/api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id` | 1 | UNKNOWN — VERIFY |
| DASH-API-067 | Workforce / Shifts | GET | `/api/v1/warehouse/staff/shifts` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-068 | Workforce / Shifts | GET | `/api/v1/warehouse/staff/shifts/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-069 | Workforce / Shifts | POST | `/api/v1/warehouse/staff/shifts` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-070 | Workforce / Shifts | PUT | `/api/v1/warehouse/staff/shifts/:id` | 3 | ACTIVE — NEW BACKEND |
| DASH-API-071 | Workforce / Earnings | GET | `/api/v1/admin/finance/rider-cash/payouts` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-072 | Workforce / Earnings | GET | `/api/v1/admin/finance/picker-withdrawals` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-073 | Workforce / Earnings | PATCH | `/api/v1/admin/finance/picker-withdrawals/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-074 | Workforce / Earnings | POST | `/api/v1/admin/finance/approvals/:id/decision` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-075 | Workforce / Payouts | GET | `/api/v1/admin/finance/vendor-payments/payments` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-076 | Workforce / Payouts | POST | `/api/v1/admin/finance/vendor-payments/payments/:id/advance` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-077 | Earning Rules | GET | `/api/v1/admin/finance/config/commission-slabs` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-078 | Warehouse | GET | `/api/v1/warehouse/inbound/grns` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-079 | Warehouse | POST | `/api/v1/warehouse/inbound/grns/:id/start` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-080 | Warehouse | POST | `/api/v1/warehouse/inbound/grns/:id/discrepancy` | 4 | ACTIVE — NEW BACKEND |
| DASH-API-081 | Warehouse | POST | `/api/v1/warehouse/inbound/grns/:id/complete` | 2 | ACTIVE — NEW BACKEND |
| DASH-API-082 | Warehouse | POST | `/api/v1/warehouse/qc/inspections` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-083 | Warehouse | GET | `/api/v1/darkstore/inbound/putaway` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-084 | Warehouse | POST | `/api/v1/darkstore/inbound/putaway/:id/assign` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-085 | Warehouse | POST | `/api/v1/darkstore/inbound/putaway/:id/complete` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-086 | Warehouse | GET | `/api/v1/warehouse/transfers` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-087 | Warehouse | PUT | `/api/v1/warehouse/transfers/:id/status` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-088 | Warehouse | GET | `/api/v1/warehouse/inventory/items` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-089 | Warehouse | GET | `/api/v1/warehouse/utilities/zones` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-090 | Vendors | GET | `/api/v1/admin/vendor/vendors` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-091 | Vendors | PATCH | `/api/v1/admin/vendor/vendors/:id/stage` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-092 | System / Users | GET | `/api/v1/admin/users` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-093 | System / Users | POST | `/api/v1/admin/users` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-094 | System / Users | PUT | `/api/v1/admin/users/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-095 | System / Users | POST | `/api/v1/admin/users/verification/send-otp` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-096 | System / Users | POST | `/api/v1/admin/users/verification/verify-otp` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-097 | Roles | GET | `/api/v1/admin/roles` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-098 | System / Settings | GET | `/api/v1/admin/platform-config` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-099 | System / Settings | PUT | `/api/v1/admin/platform-config/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-100 | Workspace | GET | `/api/v1/admin/platform-config/workspace.:moduleId` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-101 | Notifications | GET | `/api/v1/admin/notifications/templates` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-102 | Notifications | PUT | `/api/v1/admin/notifications/templates/:id` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-103 | Notifications | GET | `/api/v1/admin/notifications/history` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-104 | Notifications | POST | `/api/v1/admin/notifications/history/:id/retry` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-105 | Integrations | GET | `/api/v1/admin/integrations/health` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-106 | Integrations | POST | `/api/v1/admin/integrations/:system/test` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-107 | Account | GET | `/api/v1/admin/app-settings` | 1 | ACTIVE — NEW BACKEND |
| DASH-API-108 | Account | PUT | `/api/v1/admin/app-settings` | 1 | ACTIVE — NEW BACKEND |

**Call sites total:** 136  
**Unique APIs:** 108
