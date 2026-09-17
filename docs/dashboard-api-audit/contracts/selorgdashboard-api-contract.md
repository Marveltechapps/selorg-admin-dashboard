# Contract 1 — selorgdashboard

Answers: **What APIs does Dashboard call/need?**

Base URL: `VITE_API_URL` → New Backend `http://localhost:3333`

| Metric | Count |
| --- | ---: |
| Total API call sites | 136 |
| Unique APIs | 108 |
| New Backend APIs | 104 |
| Old Backend APIs | 0 |
| New → Old APIs | 0 |
| APIs requiring migration | 0 |
| New APIs required | 2 |

## DASH-API-001

```text
API Name: Admin login
Dashboard Module: Authentication
Page / Component: LoginPage / authService.login
API Service / Hook: authService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/auth/login
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: None (returns JWT)
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { email|username, password } — UNKNOWN exact field names — REQUIRES VERIFICATION
Response: JWT + admin user — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — admin.routes.ts authRouter POST /login
Old Backend Dependency: none live; YES — legacy admin auth
Usage Count: 1
Source File: authService.real.ts
Source Line: 46
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-002

```text
API Name: Realtime analytics
Dashboard Module: Dashboard
Page / Component: DashboardPage / dashboardService
API Service / Hook: dashboardService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/analytics/realtime
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer admin JWT
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: RealtimeMetrics — UNKNOWN full schema — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — analytics.routes.ts GET /realtime
Old Backend Dependency: none live; YES — legacy admin analytics
Usage Count: 1
Source File: dashboardService.real.ts
Source Line: 91
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-003

```text
API Name: List admin orders
Dashboard Module: Orders
Page / Component: OrdersWorkspacePage / useOrders
API Service / Hook: orderService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/orders
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a; query status/limit used by picking
Response: order list — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — admin.routes.ts GET /orders
Old Backend Dependency: none live; YES
Usage Count: 3
Source File: orderService.real.ts
Source Line: 182
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-004

```text
API Name: Get admin order
Dashboard Module: Orders
Page / Component: OrdersWorkspacePage / order detail
API Service / Hook: orderService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/orders/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: order — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 5
Source File: orderService.real.ts
Source Line: 188
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-005

```text
API Name: Get order logs
Dashboard Module: Orders
Page / Component: orderService.getLogs
API Service / Hook: orderService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/orders/:id/logs
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: logs — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — GET /orders/:id/logs
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: orderService.real.ts
Source Line: 197
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-006

```text
API Name: Update order status
Dashboard Module: Orders
Page / Component: orderService.updateStatus / cancel
API Service / Hook: orderService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/customer/orders/:id/update-status
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { status, note? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — order.routes.ts
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: orderService.real.ts
Source Line: 212
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-007

```text
API Name: Create admin order
Dashboard Module: Orders
Page / Component: orderService.create
API Service / Hook: orderService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/orders
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: Admin order input — UNKNOWN — REQUIRES VERIFICATION
Response: order — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — placeOrderOnBehalf
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: orderService.real.ts
Source Line: 229
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-008

```text
API Name: Reassign picker
Dashboard Module: Darkstore / Picking
Page / Component: PickingQueuePage / pickingService
API Service / Hook: pickingService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/orders/:id/reassign-picker
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { picker }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: NO — not found in selorg-service-development
Old Backend Dependency: none live; NO matching admin-orders route found (picker shift reassign is unrelated)
Usage Count: 1
Source File: pickingService.real.ts
Source Line: 92
Status: NEW API REQUIRED
Migration Required: Yes / Verify
Notes: Dashboard-scoped only
```

## DASH-API-009

```text
API Name: List products
Dashboard Module: Catalog
Page / Component: CatalogPage / useCatalog
API Service / Hook: catalogService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/products
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a; paged uses page,limit,q
Response: products + optional meta — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — /api/v1/admin/products
Old Backend Dependency: none live; YES
Usage Count: 3
Source File: catalogService.real.ts
Source Line: 54
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-010

```text
API Name: Create product
Dashboard Module: Catalog
Page / Component: useCatalog create
API Service / Hook: catalogService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/products
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: AdminProductInput — UNKNOWN — REQUIRES VERIFICATION
Response: product — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: catalogService.real.ts
Source Line: 90
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-011

```text
API Name: Update product
Dashboard Module: Catalog
Page / Component: useCatalog update / setPublished
API Service / Hook: catalogService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/admin/products/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: partial product — UNKNOWN — REQUIRES VERIFICATION
Response: product — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: catalogService.real.ts
Source Line: 94
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-012

```text
API Name: Delete product
Dashboard Module: Catalog
Page / Component: useCatalog delete
API Service / Hook: catalogService.real.ts
HTTP Method: DELETE
Endpoint: /api/v1/admin/products/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: catalogService.real.ts
Source Line: 98
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-013

```text
API Name: Bulk upload products
Dashboard Module: Catalog
Page / Component: BulkUploadModal
API Service / Hook: catalogService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/products/bulk-upload
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer (multipart)
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: FormData file
Response: BulkUploadResult — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: catalogService.real.ts
Source Line: 105
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-014

```text
API Name: Bulk upload template
Dashboard Module: Catalog
Page / Component: BulkUploadModal
API Service / Hook: BulkUploadModal.tsx
HTTP Method: GET
Endpoint: /api/v1/admin/products/bulk-upload/template
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: file/template — UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — products.admin.routes.ts
Old Backend Dependency: none live; UNKNOWN — REQUIRES VERIFICATION
Usage Count: 1
Source File: BulkUploadModal.tsx
Source Line: 10
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-015

```text
API Name: List coupons
Dashboard Module: Catalog / Promotions
Page / Component: PromotionsPage
API Service / Hook: promotionsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/customer/admin/coupons
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: promotionsService.real.ts
Source Line: 8
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-016

```text
API Name: Update coupon
Dashboard Module: Catalog / Promotions
Page / Component: PromotionsPage
API Service / Hook: promotionsService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/customer/admin/coupons/:code
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: promotionsService.real.ts
Source Line: 33
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-017

```text
API Name: List banners
Dashboard Module: Catalog / Promotions
Page / Component: PromotionsPage
API Service / Hook: promotionsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/customer/banners
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer or public — UNKNOWN — REQUIRES VERIFICATION
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: promotionsService.real.ts
Source Line: 21
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-018

```text
API Name: Revenue analytics
Dashboard Module: Catalog / Promotions
Page / Component: PromotionsPage
API Service / Hook: promotionsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/analytics/revenue
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — analytics GET /revenue
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: promotionsService.real.ts
Source Line: 27
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-019

```text
API Name: List all categories
Dashboard Module: Categories
Page / Component: CategoryTreePage
API Service / Hook: categoryService.real.ts
HTTP Method: GET
Endpoint: /api/v1/customer/admin/categories/all
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: categoryService.real.ts
Source Line: 51
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-020

```text
API Name: Create category
Dashboard Module: Categories
Page / Component: useCategories
API Service / Hook: categoryService.real.ts
HTTP Method: POST
Endpoint: /api/v1/customer/admin/categories
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: category fields — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: categoryService.real.ts
Source Line: 63
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-021

```text
API Name: Update category
Dashboard Module: Categories
Page / Component: useCategories
API Service / Hook: categoryService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/customer/admin/categories/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { isActive } or category fields
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: categoryService.real.ts
Source Line: 58
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-022

```text
API Name: Delete category
Dashboard Module: Categories
Page / Component: useCategories
API Service / Hook: categoryService.real.ts
HTTP Method: DELETE
Endpoint: /api/v1/customer/admin/categories/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: categoryService.real.ts
Source Line: 81
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-023

```text
API Name: List customers
Dashboard Module: Commerce / Customers
Page / Component: CustomersPage
API Service / Hook: customerService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/customers
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: customerService.real.ts
Source Line: 8
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-024

```text
API Name: Get customer
Dashboard Module: Commerce / Customers
Page / Component: customerService after wallet credit
API Service / Hook: customerService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/customers/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: customerService.real.ts
Source Line: 16
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-025

```text
API Name: Create customer
Dashboard Module: Commerce / Customers
Page / Component: useCustomers
API Service / Hook: customerService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/customers
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: customerService.real.ts
Source Line: 24
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-026

```text
API Name: Update customer status
Dashboard Module: Commerce / Customers
Page / Component: useCustomers
API Service / Hook: customerService.real.ts
HTTP Method: PATCH
Endpoint: /api/v1/admin/customers/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: customerService.real.ts
Source Line: 20
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-027

```text
API Name: Credit wallet
Dashboard Module: Commerce / Customers
Page / Component: useCustomers
API Service / Hook: customerService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/customers/:id/wallet/credit
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { amount }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: customerService.real.ts
Source Line: 15
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-028

```text
API Name: List support tickets
Dashboard Module: Commerce / Support
Page / Component: SupportPage / TicketConsolePage
API Service / Hook: cxTicketService.real.ts / supportTicketService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/support/tickets
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: cxTicketService.real.ts / supportTicketService.real.ts
Source Line: 8
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-029

```text
API Name: Add ticket note
Dashboard Module: Commerce / Support
Page / Component: Support / Ticket console
API Service / Hook: cxTicketService / supportTicketService
HTTP Method: POST
Endpoint: /api/v1/admin/support/tickets/:id/notes
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { text, internal? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: cxTicketService / supportTicketService
Source Line: 14
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-030

```text
API Name: Assign ticket
Dashboard Module: Commerce / Support
Page / Component: Support / Ticket console
API Service / Hook: cxTicketService / supportTicketService
HTTP Method: POST
Endpoint: /api/v1/admin/support/tickets/:id/assign
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { agent }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: cxTicketService / supportTicketService
Source Line: 22
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-031

```text
API Name: Update ticket status
Dashboard Module: Commerce / Support
Page / Component: Support / Ticket console
API Service / Hook: cxTicketService / supportTicketService
HTTP Method: PATCH
Endpoint: /api/v1/admin/support/tickets/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: cxTicketService / supportTicketService
Source Line: 18
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-032

```text
API Name: List CMS pages
Dashboard Module: CMS
Page / Component: ContentPipelinePage / ContentCalendarPage
API Service / Hook: contentService.real.ts
HTTP Method: GET
Endpoint: /api/v1/customer/admin/cms/pages
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: contentService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-033

```text
API Name: Update CMS page stage
Dashboard Module: CMS
Page / Component: ContentPipelinePage
API Service / Hook: contentService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/customer/admin/cms/pages/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { stage }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: contentService.real.ts
Source Line: 14
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-034

```text
API Name: List media
Dashboard Module: CMS
Page / Component: MediaLibraryPage
API Service / Hook: mediaService.real.ts
HTTP Method: GET
Endpoint: /api/v1/customer/admin/cms/media
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: mediaService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-035

```text
API Name: Delete media
Dashboard Module: CMS
Page / Component: MediaLibraryPage
API Service / Hook: mediaService.real.ts
HTTP Method: DELETE
Endpoint: /api/v1/customer/admin/cms/media/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: mediaService.real.ts
Source Line: 13
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-036

```text
API Name: List home sections
Dashboard Module: CMS
Page / Component: HomeBuilderPage
API Service / Hook: homeSectionService.real.ts
HTTP Method: GET
Endpoint: /api/v1/customer/admin/home/sections
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: homeSectionService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-037

```text
API Name: Enable/disable home section
Dashboard Module: CMS
Page / Component: HomeBuilderPage
API Service / Hook: homeSectionService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/customer/admin/home/sections/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { enabled }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: homeSectionService.real.ts
Source Line: 13
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-038

```text
API Name: Reorder home sections
Dashboard Module: CMS
Page / Component: HomeBuilderPage
API Service / Hook: homeSectionService.real.ts
HTTP Method: POST
Endpoint: /api/v1/customer/admin/home/sections/reorder
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { direction }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — home.routes.ts
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: homeSectionService.real.ts
Source Line: 19
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-039

```text
API Name: List packing queue / bags
Dashboard Module: Darkstore
Page / Component: BagsPage
API Service / Hook: bagsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/darkstore/packing/queue
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: bagsService.real.ts
Source Line: 8
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-040

```text
API Name: Update bag rack
Dashboard Module: Darkstore
Page / Component: BagsPage
API Service / Hook: bagsService.real.ts
HTTP Method: PATCH
Endpoint: /api/v1/darkstore/orders/:id/bag-rack
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { rack }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: bagsService.real.ts
Source Line: 16
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-041

```text
API Name: List stores (merch)
Dashboard Module: Darkstore
Page / Component: StoresPage
API Service / Hook: useStores.ts
HTTP Method: GET
Endpoint: /api/v1/customer/admin/merch/stores
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: useStores.ts
Source Line: 32
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-042

```text
API Name: Stock levels
Dashboard Module: Darkstore
Page / Component: StoreInventoryPage
API Service / Hook: useStoreInventory.ts
HTTP Method: GET
Endpoint: /api/v1/darkstore/inventory/stock-levels
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: useStoreInventory.ts
Source Line: 25
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-043

```text
API Name: List shelves/racks
Dashboard Module: Darkstore
Page / Component: RacksPage
API Service / Hook: useRacks.ts
HTTP Method: GET
Endpoint: /api/v1/darkstore/inventory/shelves
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: useRacks.ts
Source Line: 41
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-044

```text
API Name: Export report (POST)
Dashboard Module: Darkstore / Reports
Page / Component: ReportsCatalogPage.handleGenerate
API Service / Hook: ReportsCatalogPage.tsx
HTTP Method: POST
Endpoint: /api/v1/darkstore/reports/export
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { type, name }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: PARTIAL — GET /reports/export and POST /analytics/export exist; POST /reports/export NOT found
Old Backend Dependency: none live; YES — darkstore reports
Usage Count: 1
Source File: ReportsCatalogPage.tsx
Source Line: 33
Status: UNKNOWN — VERIFY
Migration Required: Yes / Verify
Notes: Dashboard-scoped only
```

## DASH-API-045

```text
API Name: Inventory report
Dashboard Module: Darkstore / Reports
Page / Component: ReportsCatalogPage.handleDownload
API Service / Hook: ReportsCatalogPage.tsx
HTTP Method: GET
Endpoint: /api/v1/darkstore/reports/inventory
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: ReportsCatalogPage.tsx
Source Line: 44
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-046

```text
API Name: Staff report
Dashboard Module: Darkstore / Reports
Page / Component: ReportsCatalogPage.handleDownload
API Service / Hook: ReportsCatalogPage.tsx
HTTP Method: GET
Endpoint: /api/v1/darkstore/reports/staff
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: ReportsCatalogPage.tsx
Source Line: 45
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-047

```text
API Name: Compliance report
Dashboard Module: Darkstore / Reports
Page / Component: ReportsCatalogPage.handleDownload
API Service / Hook: ReportsCatalogPage.tsx
HTTP Method: GET
Endpoint: /api/v1/darkstore/reports/compliance
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: ReportsCatalogPage.tsx
Source Line: 46
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-048

```text
API Name: Export report (GET)
Dashboard Module: Darkstore / Reports
Page / Component: ReportsCatalogPage.handleDownload
API Service / Hook: ReportsCatalogPage.tsx
HTTP Method: GET
Endpoint: /api/v1/darkstore/reports/export
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — GET /reports/export
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: ReportsCatalogPage.tsx
Source Line: 47
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-049

```text
API Name: HSD fleet
Dashboard Module: Monitoring
Page / Component: ScannerPage
API Service / Hook: useScanner.ts
HTTP Method: GET
Endpoint: /api/v1/darkstore/hsd/fleet
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: useScanner.ts
Source Line: 33
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-050

```text
API Name: HSD logs
Dashboard Module: Monitoring
Page / Component: ScannerPage
API Service / Hook: useScanner.ts
HTTP Method: GET
Endpoint: /api/v1/darkstore/hsd/logs
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: useScanner.ts
Source Line: 63
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-051

```text
API Name: Darkstore audit logs
Dashboard Module: Monitoring
Page / Component: ScanHistoryPage
API Service / Hook: useScanHistory.ts
HTTP Method: GET
Endpoint: /api/v1/darkstore/utilities/audit-logs
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: useScanHistory.ts
Source Line: 31
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-052

```text
API Name: Admin audit logs
Dashboard Module: Monitoring
Page / Component: AuditLogPage
API Service / Hook: useAuditLog.ts
HTTP Method: GET
Endpoint: /api/v1/admin/audit/logs
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: useAuditLog.ts
Source Line: 40
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-053

```text
API Name: Fraud alerts
Dashboard Module: Monitoring
Page / Component: ExceptionsTriagePage
API Service / Hook: exceptionsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/fraud/alerts
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: exceptionsService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-054

```text
API Name: Update fraud alert
Dashboard Module: Monitoring
Page / Component: ExceptionsTriagePage
API Service / Hook: exceptionsService.real.ts
HTTP Method: PATCH
Endpoint: /api/v1/admin/fraud/alerts/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { owner }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: exceptionsService.real.ts
Source Line: 13
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-055

```text
API Name: Dispatch map riders
Dashboard Module: Riders
Page / Component: RidersLivePage
API Service / Hook: ridersService.real.ts
HTTP Method: GET
Endpoint: /api/v1/rider/dispatch/map/riders
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: ridersService.real.ts
Source Line: 29
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-056

```text
API Name: List admin riders
Dashboard Module: Riders
Page / Component: RidersLivePage / Directory / Approvals
API Service / Hook: ridersService / directory / approvals
HTTP Method: GET
Endpoint: /api/v1/admin/riders
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 3
Source File: ridersService / directory / approvals
Source Line: 50
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-057

```text
API Name: Fleet summary
Dashboard Module: Riders
Page / Component: RidersLivePage stats
API Service / Hook: ridersService.real.ts
HTTP Method: GET
Endpoint: /api/v1/rider/fleet/summary
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — verify exact path
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: ridersService.real.ts
Source Line: 68
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-058

```text
API Name: Update rider status
Dashboard Module: Riders / Approvals
Page / Component: Approvals / Directory
API Service / Hook: approvalService / directoryService
HTTP Method: PATCH
Endpoint: /api/v1/admin/riders/:id/status
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { status, note? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: approvalService / directoryService
Source Line: 19
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-059

```text
API Name: List pickers
Dashboard Module: Workforce
Page / Component: PickerDirectoryPage
API Service / Hook: directoryService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/picker/pickers
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: directoryService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-060

```text
API Name: Update picker status
Dashboard Module: Workforce
Page / Component: Directory setStatus
API Service / Hook: directoryService.real.ts
HTTP Method: PATCH
Endpoint: /api/v1/admin/picker/pickers/:id/status
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: directoryService.real.ts
Source Line: 18
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-061

```text
API Name: Picker assignment
Dashboard Module: Workforce
Page / Component: RosterPage
API Service / Hook: rosterService.real.ts
HTTP Method: PATCH
Endpoint: /api/v1/admin/picker/pickers/:id/assignment
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: rosterService.real.ts
Source Line: 17
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-062

```text
API Name: Shift change requests
Dashboard Module: Workforce
Page / Component: RosterPage
API Service / Hook: rosterService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/picker/shift-change-requests
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: rosterService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-063

```text
API Name: Decide shift change
Dashboard Module: Workforce
Page / Component: RosterPage
API Service / Hook: rosterService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/picker/shift-change-requests/:id/decision
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { decision }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: rosterService.real.ts
Source Line: 13
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-064

```text
API Name: List picker approvals
Dashboard Module: Approvals
Page / Component: PickerApprovalsPage
API Service / Hook: approvalService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/picker/approvals
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: approvalService.real.ts
Source Line: 6
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-065

```text
API Name: Decide picker approval
Dashboard Module: Approvals
Page / Component: PickerApprovalsPage
API Service / Hook: approvalService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/picker/approvals/:id/decision
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { decision, note }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: NO — decision route missing (GET /approvals stub only)
Old Backend Dependency: none live; path/shape differ on legacy
Usage Count: 1
Source File: approvalService.real.ts
Source Line: 21
Status: NEW API REQUIRED
Migration Required: Yes
Notes: Dashboard-scoped only; high priority gap
```

## DASH-API-066

```text
API Name: Assign reviewer
Dashboard Module: Approvals
Page / Component: ApprovalWorkspacePage
API Service / Hook: approvalService.real.ts
HTTP Method: PATCH
Endpoint: /api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { reviewer }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: PARTIAL — pathForKind patch; exact reviewer field support UNKNOWN
Old Backend Dependency: none live; UNKNOWN — REQUIRES VERIFICATION
Usage Count: 1
Source File: approvalService.real.ts
Source Line: 25
Status: UNKNOWN — VERIFY
Migration Required: Yes / Verify
Notes: Dashboard-scoped only
```

## DASH-API-067

```text
API Name: List shifts
Dashboard Module: Workforce / Shifts
Page / Component: ShiftsPage
API Service / Hook: shiftsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/warehouse/staff/shifts
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: shiftsService.real.ts
Source Line: 9
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-068

```text
API Name: Get shift
Dashboard Module: Workforce / Shifts
Page / Component: shiftsService.duplicate
API Service / Hook: shiftsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/warehouse/staff/shifts/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: shiftsService.real.ts
Source Line: 26
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-069

```text
API Name: Create shift
Dashboard Module: Workforce / Shifts
Page / Component: shiftsService.duplicate
API Service / Hook: shiftsService.real.ts
HTTP Method: POST
Endpoint: /api/v1/warehouse/staff/shifts
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: shift payload — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: shiftsService.real.ts
Source Line: 27
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-070

```text
API Name: Update shift
Dashboard Module: Workforce / Shifts
Page / Component: ShiftsPage activate/update/remove
API Service / Hook: shiftsService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/warehouse/staff/shifts/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: status or patch fields
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 3
Source File: shiftsService.real.ts
Source Line: 17
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-071

```text
API Name: Rider cash payouts
Dashboard Module: Workforce / Earnings
Page / Component: RiderEarningsPage
API Service / Hook: earningsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/finance/rider-cash/payouts
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: earningsService.real.ts
Source Line: 9
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-072

```text
API Name: Picker withdrawals
Dashboard Module: Workforce / Earnings
Page / Component: PickerEarningsPage
API Service / Hook: earningsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/finance/picker-withdrawals
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: earningsService.real.ts
Source Line: 10
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-073

```text
API Name: Approve picker withdrawal
Dashboard Module: Workforce / Earnings
Page / Component: PickerEarningsPage
API Service / Hook: earningsService.real.ts
HTTP Method: PATCH
Endpoint: /api/v1/admin/finance/picker-withdrawals/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: earningsService.real.ts
Source Line: 18
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-074

```text
API Name: Finance approval decision
Dashboard Module: Workforce / Earnings
Page / Component: Earnings / EarningRules
API Service / Hook: earningsService / earningRuleService
HTTP Method: POST
Endpoint: /api/v1/admin/finance/approvals/:id/decision
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { decision|action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: earningsService / earningRuleService
Source Line: 21
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-075

```text
API Name: Vendor payments list
Dashboard Module: Workforce / Payouts
Page / Component: PayoutsPage
API Service / Hook: payoutsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/finance/vendor-payments/payments
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: payoutsService.real.ts
Source Line: 9
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-076

```text
API Name: Advance vendor payment
Dashboard Module: Workforce / Payouts
Page / Component: PayoutsPage
API Service / Hook: payoutsService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/finance/vendor-payments/payments/:id/advance
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a or empty
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: payoutsService.real.ts
Source Line: 17
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-077

```text
API Name: Commission slabs
Dashboard Module: Earning Rules
Page / Component: EarningRulesPage
API Service / Hook: earningRuleService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/finance/config/commission-slabs
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: earningRuleService.real.ts
Source Line: 9
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-078

```text
API Name: List GRNs
Dashboard Module: Warehouse
Page / Component: ReceivingPage
API Service / Hook: grnService.real.ts
HTTP Method: GET
Endpoint: /api/v1/warehouse/inbound/grns
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: grnService.real.ts
Source Line: 10
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-079

```text
API Name: Start GRN
Dashboard Module: Warehouse
Page / Component: ReceivingPage
API Service / Hook: grnService.real.ts
HTTP Method: POST
Endpoint: /api/v1/warehouse/inbound/grns/:id/start
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: grnService.real.ts
Source Line: 17
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-080

```text
API Name: GRN discrepancy
Dashboard Module: Warehouse
Page / Component: ReceivingPage / PutawayAssignPage
API Service / Hook: grnService / putawayService
HTTP Method: POST
Endpoint: /api/v1/warehouse/inbound/grns/:id/discrepancy
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { action, assigned? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 4
Source File: grnService / putawayService
Source Line: 22
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-081

```text
API Name: Complete GRN
Dashboard Module: Warehouse
Page / Component: ReceivingPage
API Service / Hook: grnService.real.ts
HTTP Method: POST
Endpoint: /api/v1/warehouse/inbound/grns/:id/complete
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 2
Source File: grnService.real.ts
Source Line: 31
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-082

```text
API Name: Create QC inspection
Dashboard Module: Warehouse
Page / Component: ReceivingPage sendToQc
API Service / Hook: grnService.real.ts
HTTP Method: POST
Endpoint: /api/v1/warehouse/qc/inspections
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { grnId }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: grnService.real.ts
Source Line: 27
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-083

```text
API Name: List putaway tasks
Dashboard Module: Warehouse
Page / Component: PutawayAssignPage
API Service / Hook: putawayService.real.ts
HTTP Method: GET
Endpoint: /api/v1/darkstore/inbound/putaway
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: putawayService.real.ts
Source Line: 10
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-084

```text
API Name: Assign putaway
Dashboard Module: Warehouse
Page / Component: PutawayAssignPage
API Service / Hook: putawayService.real.ts
HTTP Method: POST
Endpoint: /api/v1/darkstore/inbound/putaway/:id/assign
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { assigned }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: putawayService.real.ts
Source Line: 17
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-085

```text
API Name: Complete putaway
Dashboard Module: Warehouse
Page / Component: PutawayAssignPage
API Service / Hook: putawayService.real.ts
HTTP Method: POST
Endpoint: /api/v1/darkstore/inbound/putaway/:id/complete
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: putawayService.real.ts
Source Line: 18
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-086

```text
API Name: List transfers
Dashboard Module: Warehouse
Page / Component: TransfersKanbanPage
API Service / Hook: transferService.real.ts
HTTP Method: GET
Endpoint: /api/v1/warehouse/transfers
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — verify path vs inventory/transfers
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: transferService.real.ts
Source Line: 9
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-087

```text
API Name: Advance transfer
Dashboard Module: Warehouse
Page / Component: TransfersKanbanPage
API Service / Hook: transferService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/warehouse/transfers/:id/status
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — verify exact mount
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: transferService.real.ts
Source Line: 16
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-088

```text
API Name: Inventory items
Dashboard Module: Warehouse
Page / Component: WarehouseInventoryPage
API Service / Hook: useWarehouseInventory.ts
HTTP Method: GET
Endpoint: /api/v1/warehouse/inventory/items
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: useWarehouseInventory.ts
Source Line: 30
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-089

```text
API Name: Warehouse zones
Dashboard Module: Warehouse
Page / Component: WarehouseHierarchyPage
API Service / Hook: hierarchyService.ts
HTTP Method: GET
Endpoint: /api/v1/warehouse/utilities/zones
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: hierarchyService.ts
Source Line: 29
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-090

```text
API Name: List vendors
Dashboard Module: Vendors
Page / Component: VendorsPage
API Service / Hook: vendorService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/vendor/vendors
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: vendorService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-091

```text
API Name: Update vendor stage
Dashboard Module: Vendors
Page / Component: VendorsPage
API Service / Hook: vendorService.real.ts
HTTP Method: PATCH
Endpoint: /api/v1/admin/vendor/vendors/:id/stage
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { stage }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: vendorService.real.ts
Source Line: 14
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-092

```text
API Name: List admin users
Dashboard Module: System / Users
Page / Component: UsersDirectoryPage
API Service / Hook: usersService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/users
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: usersService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-093

```text
API Name: Create admin user
Dashboard Module: System / Users
Page / Component: UsersDirectoryPage
API Service / Hook: usersService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/users
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: usersService.real.ts
Source Line: 18
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-094

```text
API Name: Update admin user
Dashboard Module: System / Users
Page / Component: UsersDirectoryPage
API Service / Hook: usersService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/admin/users/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: usersService.real.ts
Source Line: 14
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-095

```text
API Name: Send create-user OTP
Dashboard Module: System / Users
Page / Component: UsersDirectoryPage
API Service / Hook: usersService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/users/verification/send-otp
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { email }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: usersService.real.ts
Source Line: 22
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-096

```text
API Name: Verify create-user OTP
Dashboard Module: System / Users
Page / Component: UsersDirectoryPage
API Service / Hook: usersService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/users/verification/verify-otp
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { email, otp, verificationRequestId }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: usersService.real.ts
Source Line: 26
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-097

```text
API Name: List roles
Dashboard Module: Roles
Page / Component: RolesPage
API Service / Hook: rolesService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/roles
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: rolesService.real.ts
Source Line: 13
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-098

```text
API Name: List platform config
Dashboard Module: System / Settings
Page / Component: SettingsPage
API Service / Hook: settingsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/platform-config
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: settingsService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-099

```text
API Name: Update platform config
Dashboard Module: System / Settings
Page / Component: SettingsPage
API Service / Hook: settingsService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/admin/platform-config/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { value }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: settingsService.real.ts
Source Line: 13
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-100

```text
API Name: Workspace config key
Dashboard Module: Workspace
Page / Component: WorkspaceModulePage
API Service / Hook: workspaceService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/platform-config/workspace.:moduleId
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES — GET /platform-config/:key
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: workspaceService.real.ts
Source Line: 8
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-101

```text
API Name: List templates
Dashboard Module: Notifications
Page / Component: NotificationsPage
API Service / Hook: notificationService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/notifications/templates
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: notificationService.real.ts
Source Line: 8
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-102

```text
API Name: Update template
Dashboard Module: Notifications
Page / Component: NotificationsPage
API Service / Hook: notificationService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/admin/notifications/templates/:id
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: { active }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: notificationService.real.ts
Source Line: 20
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-103

```text
API Name: Notification history
Dashboard Module: Notifications
Page / Component: NotificationsPage
API Service / Hook: notificationService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/notifications/history
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: notificationService.real.ts
Source Line: 14
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-104

```text
API Name: Retry notification
Dashboard Module: Notifications
Page / Component: NotificationsPage
API Service / Hook: notificationService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/notifications/history/:id/retry
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: notificationService.real.ts
Source Line: 24
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-105

```text
API Name: Integration health
Dashboard Module: Integrations
Page / Component: IntegrationsPage
API Service / Hook: integrationService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/integrations/health
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: integrationService.real.ts
Source Line: 7
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-106

```text
API Name: Test integration
Dashboard Module: Integrations
Page / Component: IntegrationsPage
API Service / Hook: integrationService.real.ts
HTTP Method: POST
Endpoint: /api/v1/admin/integrations/:system/test
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: integrationService.real.ts
Source Line: 13
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-107

```text
API Name: Get notification prefs
Dashboard Module: Account
Page / Component: AccountPage
API Service / Hook: notificationPrefsService.real.ts
HTTP Method: GET
Endpoint: /api/v1/admin/app-settings
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: notificationPrefsService.real.ts
Source Line: 8
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

## DASH-API-108

```text
API Name: Update notification prefs
Dashboard Module: Account
Page / Component: AccountPage
API Service / Hook: notificationPrefsService.real.ts
HTTP Method: PUT
Endpoint: /api/v1/admin/app-settings
Base URL: VITE_API_URL (default http://localhost:3333)
Authentication: Bearer
Headers: Content-Type application/json; Authorization Bearer when token present
Path Parameters: per path template
Query Parameters: UNKNOWN — REQUIRES VERIFICATION
Request Body: NotificationPrefs — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Response: UNKNOWN — REQUIRES VERIFICATION (apiClient Error)
Current Backend: New Backend
Target Backend: New Backend
New Backend Equivalent: YES
Old Backend Dependency: none live; YES
Usage Count: 1
Source File: notificationPrefsService.real.ts
Source Line: 12
Status: ACTIVE — NEW BACKEND
Migration Required: No
Notes: Dashboard-scoped only
```

