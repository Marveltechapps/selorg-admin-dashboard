# Contract 2 — selorg-service-development

Answers: **What APIs does New Backend expose for Dashboard?**

## A. Dashboard-related APIs

### DASH-API-001

```text
API Name: Admin login
Endpoint: /api/v1/admin/auth/login
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/auth/login
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Authentication
Dashboard Module: Authentication
Frontend Caller: LoginPage / authService.login
Request: { email|username, password } — UNKNOWN exact field names — REQUIRES VERIFICATION
Response: JWT + admin user — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — admin.routes.ts authRouter POST /login
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-002

```text
API Name: Realtime analytics
Endpoint: /api/v1/admin/analytics/realtime
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/analytics/realtime
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Dashboard
Dashboard Module: Dashboard
Frontend Caller: DashboardPage / dashboardService
Request: n/a
Response: RealtimeMetrics — UNKNOWN full schema — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — analytics.routes.ts GET /realtime
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-003

```text
API Name: List admin orders
Endpoint: /api/v1/admin/orders
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/orders
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Orders
Dashboard Module: Orders
Frontend Caller: OrdersWorkspacePage / useOrders
Request: n/a; query status/limit used by picking
Response: order list — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — admin.routes.ts GET /orders
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-004

```text
API Name: Get admin order
Endpoint: /api/v1/admin/orders/:id
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/orders/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Orders
Dashboard Module: Orders
Frontend Caller: OrdersWorkspacePage / order detail
Request: n/a
Response: order — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-005

```text
API Name: Get order logs
Endpoint: /api/v1/admin/orders/:id/logs
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/orders/:id/logs
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Orders
Dashboard Module: Orders
Frontend Caller: orderService.getLogs
Request: n/a
Response: logs — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — GET /orders/:id/logs
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-006

```text
API Name: Update order status
Endpoint: /api/v1/customer/orders/:id/update-status
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/orders/:id/update-status
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Orders
Dashboard Module: Orders
Frontend Caller: orderService.updateStatus / cancel
Request: { status, note? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — order.routes.ts
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-007

```text
API Name: Create admin order
Endpoint: /api/v1/admin/orders
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/orders
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Orders
Dashboard Module: Orders
Frontend Caller: orderService.create
Request: Admin order input — UNKNOWN — REQUIRES VERIFICATION
Response: order — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — placeOrderOnBehalf
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-008

```text
API Name: Reassign picker
Endpoint: /api/v1/admin/orders/:id/reassign-picker
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/orders/:id/reassign-picker
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore / Picking
Dashboard Module: Darkstore / Picking
Frontend Caller: PickingQueuePage / pickingService
Request: { picker }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: NEW API REQUIRED
Source File: see New Backend notes: NO — not found in selorg-service-development
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-009

```text
API Name: List products
Endpoint: /api/v1/admin/products
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/products
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog
Dashboard Module: Catalog
Frontend Caller: CatalogPage / useCatalog
Request: n/a; paged uses page,limit,q
Response: products + optional meta — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — /api/v1/admin/products
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-010

```text
API Name: Create product
Endpoint: /api/v1/admin/products
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/products
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog
Dashboard Module: Catalog
Frontend Caller: useCatalog create
Request: AdminProductInput — UNKNOWN — REQUIRES VERIFICATION
Response: product — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-011

```text
API Name: Update product
Endpoint: /api/v1/admin/products/:id
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/products/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog
Dashboard Module: Catalog
Frontend Caller: useCatalog update / setPublished
Request: partial product — UNKNOWN — REQUIRES VERIFICATION
Response: product — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-012

```text
API Name: Delete product
Endpoint: /api/v1/admin/products/:id
HTTP Method: DELETE
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/products/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog
Dashboard Module: Catalog
Frontend Caller: useCatalog delete
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-013

```text
API Name: Bulk upload products
Endpoint: /api/v1/admin/products/bulk-upload
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/products/bulk-upload
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog
Dashboard Module: Catalog
Frontend Caller: BulkUploadModal
Request: FormData file
Response: BulkUploadResult — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-014

```text
API Name: Bulk upload template
Endpoint: /api/v1/admin/products/bulk-upload/template
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/products/bulk-upload/template
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog
Dashboard Module: Catalog
Frontend Caller: BulkUploadModal
Request: n/a
Response: file/template — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — products.admin.routes.ts
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-015

```text
API Name: List coupons
Endpoint: /api/v1/customer/admin/coupons
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/coupons
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog / Promotions
Dashboard Module: Catalog / Promotions
Frontend Caller: PromotionsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-016

```text
API Name: Update coupon
Endpoint: /api/v1/customer/admin/coupons/:code
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/coupons/:code
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog / Promotions
Dashboard Module: Catalog / Promotions
Frontend Caller: PromotionsPage
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-017

```text
API Name: List banners
Endpoint: /api/v1/customer/banners
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/banners
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog / Promotions
Dashboard Module: Catalog / Promotions
Frontend Caller: PromotionsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-018

```text
API Name: Revenue analytics
Endpoint: /api/v1/admin/analytics/revenue
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/analytics/revenue
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Catalog / Promotions
Dashboard Module: Catalog / Promotions
Frontend Caller: PromotionsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — analytics GET /revenue
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-019

```text
API Name: List all categories
Endpoint: /api/v1/customer/admin/categories/all
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/categories/all
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Categories
Dashboard Module: Categories
Frontend Caller: CategoryTreePage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-020

```text
API Name: Create category
Endpoint: /api/v1/customer/admin/categories
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/categories
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Categories
Dashboard Module: Categories
Frontend Caller: useCategories
Request: category fields — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-021

```text
API Name: Update category
Endpoint: /api/v1/customer/admin/categories/:id
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/categories/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Categories
Dashboard Module: Categories
Frontend Caller: useCategories
Request: { isActive } or category fields
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-022

```text
API Name: Delete category
Endpoint: /api/v1/customer/admin/categories/:id
HTTP Method: DELETE
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/categories/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Categories
Dashboard Module: Categories
Frontend Caller: useCategories
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-023

```text
API Name: List customers
Endpoint: /api/v1/admin/customers
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/customers
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Customers
Dashboard Module: Commerce / Customers
Frontend Caller: CustomersPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-024

```text
API Name: Get customer
Endpoint: /api/v1/admin/customers/:id
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/customers/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Customers
Dashboard Module: Commerce / Customers
Frontend Caller: customerService after wallet credit
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-025

```text
API Name: Create customer
Endpoint: /api/v1/admin/customers
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/customers
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Customers
Dashboard Module: Commerce / Customers
Frontend Caller: useCustomers
Request: UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-026

```text
API Name: Update customer status
Endpoint: /api/v1/admin/customers/:id
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/customers/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Customers
Dashboard Module: Commerce / Customers
Frontend Caller: useCustomers
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-027

```text
API Name: Credit wallet
Endpoint: /api/v1/admin/customers/:id/wallet/credit
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/customers/:id/wallet/credit
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Customers
Dashboard Module: Commerce / Customers
Frontend Caller: useCustomers
Request: { amount }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-028

```text
API Name: List support tickets
Endpoint: /api/v1/admin/support/tickets
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/support/tickets
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Support
Dashboard Module: Commerce / Support
Frontend Caller: SupportPage / TicketConsolePage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-029

```text
API Name: Add ticket note
Endpoint: /api/v1/admin/support/tickets/:id/notes
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/support/tickets/:id/notes
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Support
Dashboard Module: Commerce / Support
Frontend Caller: Support / Ticket console
Request: { text, internal? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-030

```text
API Name: Assign ticket
Endpoint: /api/v1/admin/support/tickets/:id/assign
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/support/tickets/:id/assign
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Support
Dashboard Module: Commerce / Support
Frontend Caller: Support / Ticket console
Request: { agent }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-031

```text
API Name: Update ticket status
Endpoint: /api/v1/admin/support/tickets/:id
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/support/tickets/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Commerce / Support
Dashboard Module: Commerce / Support
Frontend Caller: Support / Ticket console
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-032

```text
API Name: List CMS pages
Endpoint: /api/v1/customer/admin/cms/pages
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/cms/pages
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module CMS
Dashboard Module: CMS
Frontend Caller: ContentPipelinePage / ContentCalendarPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-033

```text
API Name: Update CMS page stage
Endpoint: /api/v1/customer/admin/cms/pages/:id
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/cms/pages/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module CMS
Dashboard Module: CMS
Frontend Caller: ContentPipelinePage
Request: { stage }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-034

```text
API Name: List media
Endpoint: /api/v1/customer/admin/cms/media
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/cms/media
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module CMS
Dashboard Module: CMS
Frontend Caller: MediaLibraryPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-035

```text
API Name: Delete media
Endpoint: /api/v1/customer/admin/cms/media/:id
HTTP Method: DELETE
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/cms/media/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module CMS
Dashboard Module: CMS
Frontend Caller: MediaLibraryPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-036

```text
API Name: List home sections
Endpoint: /api/v1/customer/admin/home/sections
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/home/sections
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module CMS
Dashboard Module: CMS
Frontend Caller: HomeBuilderPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-037

```text
API Name: Enable/disable home section
Endpoint: /api/v1/customer/admin/home/sections/:id
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/home/sections/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module CMS
Dashboard Module: CMS
Frontend Caller: HomeBuilderPage
Request: { enabled }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-038

```text
API Name: Reorder home sections
Endpoint: /api/v1/customer/admin/home/sections/reorder
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/home/sections/reorder
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module CMS
Dashboard Module: CMS
Frontend Caller: HomeBuilderPage
Request: { direction }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — home.routes.ts
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-039

```text
API Name: List packing queue / bags
Endpoint: /api/v1/darkstore/packing/queue
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/packing/queue
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore
Dashboard Module: Darkstore
Frontend Caller: BagsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-040

```text
API Name: Update bag rack
Endpoint: /api/v1/darkstore/orders/:id/bag-rack
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/orders/:id/bag-rack
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore
Dashboard Module: Darkstore
Frontend Caller: BagsPage
Request: { rack }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-041

```text
API Name: List stores (merch)
Endpoint: /api/v1/customer/admin/merch/stores
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/customer/admin/merch/stores
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore
Dashboard Module: Darkstore
Frontend Caller: StoresPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-042

```text
API Name: Stock levels
Endpoint: /api/v1/darkstore/inventory/stock-levels
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/inventory/stock-levels
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore
Dashboard Module: Darkstore
Frontend Caller: StoreInventoryPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-043

```text
API Name: List shelves/racks
Endpoint: /api/v1/darkstore/inventory/shelves
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/inventory/shelves
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore
Dashboard Module: Darkstore
Frontend Caller: RacksPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-044

```text
API Name: Export report (POST)
Endpoint: /api/v1/darkstore/reports/export
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/reports/export
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore / Reports
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleGenerate
Request: { type, name }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: UNKNOWN — VERIFY
Source File: see New Backend notes: PARTIAL — GET /reports/export and POST /analytics/export exist; POST /reports/export NOT found
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-045

```text
API Name: Inventory report
Endpoint: /api/v1/darkstore/reports/inventory
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/reports/inventory
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore / Reports
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleDownload
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-046

```text
API Name: Staff report
Endpoint: /api/v1/darkstore/reports/staff
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/reports/staff
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore / Reports
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleDownload
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-047

```text
API Name: Compliance report
Endpoint: /api/v1/darkstore/reports/compliance
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/reports/compliance
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore / Reports
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleDownload
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-048

```text
API Name: Export report (GET)
Endpoint: /api/v1/darkstore/reports/export
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/reports/export
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Darkstore / Reports
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleDownload
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — GET /reports/export
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-049

```text
API Name: HSD fleet
Endpoint: /api/v1/darkstore/hsd/fleet
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/hsd/fleet
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Monitoring
Dashboard Module: Monitoring
Frontend Caller: ScannerPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-050

```text
API Name: HSD logs
Endpoint: /api/v1/darkstore/hsd/logs
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/hsd/logs
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Monitoring
Dashboard Module: Monitoring
Frontend Caller: ScannerPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-051

```text
API Name: Darkstore audit logs
Endpoint: /api/v1/darkstore/utilities/audit-logs
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/utilities/audit-logs
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Monitoring
Dashboard Module: Monitoring
Frontend Caller: ScanHistoryPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-052

```text
API Name: Admin audit logs
Endpoint: /api/v1/admin/audit/logs
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/audit/logs
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Monitoring
Dashboard Module: Monitoring
Frontend Caller: AuditLogPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-053

```text
API Name: Fraud alerts
Endpoint: /api/v1/admin/fraud/alerts
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/fraud/alerts
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Monitoring
Dashboard Module: Monitoring
Frontend Caller: ExceptionsTriagePage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-054

```text
API Name: Update fraud alert
Endpoint: /api/v1/admin/fraud/alerts/:id
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/fraud/alerts/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Monitoring
Dashboard Module: Monitoring
Frontend Caller: ExceptionsTriagePage
Request: { owner }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-055

```text
API Name: Dispatch map riders
Endpoint: /api/v1/rider/dispatch/map/riders
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/rider/dispatch/map/riders
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Riders
Dashboard Module: Riders
Frontend Caller: RidersLivePage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-056

```text
API Name: List admin riders
Endpoint: /api/v1/admin/riders
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/riders
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Riders
Dashboard Module: Riders
Frontend Caller: RidersLivePage / Directory / Approvals
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-057

```text
API Name: Fleet summary
Endpoint: /api/v1/rider/fleet/summary
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/rider/fleet/summary
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Riders
Dashboard Module: Riders
Frontend Caller: RidersLivePage stats
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — verify exact path
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-058

```text
API Name: Update rider status
Endpoint: /api/v1/admin/riders/:id/status
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/riders/:id/status
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Riders / Approvals
Dashboard Module: Riders / Approvals
Frontend Caller: Approvals / Directory
Request: { status, note? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-059

```text
API Name: List pickers
Endpoint: /api/v1/admin/picker/pickers
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/picker/pickers
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce
Dashboard Module: Workforce
Frontend Caller: PickerDirectoryPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-060

```text
API Name: Update picker status
Endpoint: /api/v1/admin/picker/pickers/:id/status
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/picker/pickers/:id/status
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce
Dashboard Module: Workforce
Frontend Caller: Directory setStatus
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-061

```text
API Name: Picker assignment
Endpoint: /api/v1/admin/picker/pickers/:id/assignment
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/picker/pickers/:id/assignment
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce
Dashboard Module: Workforce
Frontend Caller: RosterPage
Request: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-062

```text
API Name: Shift change requests
Endpoint: /api/v1/admin/picker/shift-change-requests
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/picker/shift-change-requests
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce
Dashboard Module: Workforce
Frontend Caller: RosterPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-063

```text
API Name: Decide shift change
Endpoint: /api/v1/admin/picker/shift-change-requests/:id/decision
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/picker/shift-change-requests/:id/decision
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce
Dashboard Module: Workforce
Frontend Caller: RosterPage
Request: { decision }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-064

```text
API Name: List picker approvals
Endpoint: /api/v1/admin/picker/approvals
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/picker/approvals
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Approvals
Dashboard Module: Approvals
Frontend Caller: PickerApprovalsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-065

```text
API Name: Decide picker approval
Endpoint: /api/v1/admin/picker/approvals/:id/decision
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/picker/approvals/:id/decision
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Approvals
Dashboard Module: Approvals
Frontend Caller: PickerApprovalsPage
Request: { decision, note }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: NEW API REQUIRED
Source File: see New Backend notes: NO — decision route missing; GET /approvals stub only
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-066

```text
API Name: Assign reviewer
Endpoint: /api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Approvals
Dashboard Module: Approvals
Frontend Caller: ApprovalWorkspacePage
Request: { reviewer }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: UNKNOWN — VERIFY
Source File: see New Backend notes: PARTIAL — pathForKind patch; exact reviewer field support UNKNOWN
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-067

```text
API Name: List shifts
Endpoint: /api/v1/warehouse/staff/shifts
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/staff/shifts
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Shifts
Dashboard Module: Workforce / Shifts
Frontend Caller: ShiftsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-068

```text
API Name: Get shift
Endpoint: /api/v1/warehouse/staff/shifts/:id
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/staff/shifts/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Shifts
Dashboard Module: Workforce / Shifts
Frontend Caller: shiftsService.duplicate
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-069

```text
API Name: Create shift
Endpoint: /api/v1/warehouse/staff/shifts
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/staff/shifts
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Shifts
Dashboard Module: Workforce / Shifts
Frontend Caller: shiftsService.duplicate
Request: shift payload — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-070

```text
API Name: Update shift
Endpoint: /api/v1/warehouse/staff/shifts/:id
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/staff/shifts/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Shifts
Dashboard Module: Workforce / Shifts
Frontend Caller: ShiftsPage activate/update/remove
Request: status or patch fields
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-071

```text
API Name: Rider cash payouts
Endpoint: /api/v1/admin/finance/rider-cash/payouts
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/finance/rider-cash/payouts
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Earnings
Dashboard Module: Workforce / Earnings
Frontend Caller: RiderEarningsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-072

```text
API Name: Picker withdrawals
Endpoint: /api/v1/admin/finance/picker-withdrawals
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/finance/picker-withdrawals
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Earnings
Dashboard Module: Workforce / Earnings
Frontend Caller: PickerEarningsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-073

```text
API Name: Approve picker withdrawal
Endpoint: /api/v1/admin/finance/picker-withdrawals/:id
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/finance/picker-withdrawals/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Earnings
Dashboard Module: Workforce / Earnings
Frontend Caller: PickerEarningsPage
Request: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-074

```text
API Name: Finance approval decision
Endpoint: /api/v1/admin/finance/approvals/:id/decision
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/finance/approvals/:id/decision
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Earnings
Dashboard Module: Workforce / Earnings
Frontend Caller: Earnings / EarningRules
Request: { decision|action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-075

```text
API Name: Vendor payments list
Endpoint: /api/v1/admin/finance/vendor-payments/payments
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/finance/vendor-payments/payments
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Payouts
Dashboard Module: Workforce / Payouts
Frontend Caller: PayoutsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-076

```text
API Name: Advance vendor payment
Endpoint: /api/v1/admin/finance/vendor-payments/payments/:id/advance
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/finance/vendor-payments/payments/:id/advance
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workforce / Payouts
Dashboard Module: Workforce / Payouts
Frontend Caller: PayoutsPage
Request: n/a or empty
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-077

```text
API Name: Commission slabs
Endpoint: /api/v1/admin/finance/config/commission-slabs
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/finance/config/commission-slabs
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Earning Rules
Dashboard Module: Earning Rules
Frontend Caller: EarningRulesPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-078

```text
API Name: List GRNs
Endpoint: /api/v1/warehouse/inbound/grns
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/inbound/grns
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-079

```text
API Name: Start GRN
Endpoint: /api/v1/warehouse/inbound/grns/:id/start
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/inbound/grns/:id/start
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-080

```text
API Name: GRN discrepancy
Endpoint: /api/v1/warehouse/inbound/grns/:id/discrepancy
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/inbound/grns/:id/discrepancy
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage / PutawayAssignPage
Request: { action, assigned? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-081

```text
API Name: Complete GRN
Endpoint: /api/v1/warehouse/inbound/grns/:id/complete
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/inbound/grns/:id/complete
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-082

```text
API Name: Create QC inspection
Endpoint: /api/v1/warehouse/qc/inspections
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/qc/inspections
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage sendToQc
Request: { grnId }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-083

```text
API Name: List putaway tasks
Endpoint: /api/v1/darkstore/inbound/putaway
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/inbound/putaway
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: PutawayAssignPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-084

```text
API Name: Assign putaway
Endpoint: /api/v1/darkstore/inbound/putaway/:id/assign
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/inbound/putaway/:id/assign
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: PutawayAssignPage
Request: { assigned }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-085

```text
API Name: Complete putaway
Endpoint: /api/v1/darkstore/inbound/putaway/:id/complete
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/darkstore/inbound/putaway/:id/complete
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: PutawayAssignPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-086

```text
API Name: List transfers
Endpoint: /api/v1/warehouse/transfers
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/transfers
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: TransfersKanbanPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — verify path vs inventory/transfers
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-087

```text
API Name: Advance transfer
Endpoint: /api/v1/warehouse/transfers/:id/status
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/transfers/:id/status
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: TransfersKanbanPage
Request: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — verify exact mount
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-088

```text
API Name: Inventory items
Endpoint: /api/v1/warehouse/inventory/items
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/inventory/items
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: WarehouseInventoryPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-089

```text
API Name: Warehouse zones
Endpoint: /api/v1/warehouse/utilities/zones
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/warehouse/utilities/zones
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Warehouse
Dashboard Module: Warehouse
Frontend Caller: WarehouseHierarchyPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-090

```text
API Name: List vendors
Endpoint: /api/v1/admin/vendor/vendors
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/vendor/vendors
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Vendors
Dashboard Module: Vendors
Frontend Caller: VendorsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-091

```text
API Name: Update vendor stage
Endpoint: /api/v1/admin/vendor/vendors/:id/stage
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/vendor/vendors/:id/stage
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Vendors
Dashboard Module: Vendors
Frontend Caller: VendorsPage
Request: { stage }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-092

```text
API Name: List admin users
Endpoint: /api/v1/admin/users
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/users
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module System / Users
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-093

```text
API Name: Create admin user
Endpoint: /api/v1/admin/users
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/users
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module System / Users
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
Request: UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-094

```text
API Name: Update admin user
Endpoint: /api/v1/admin/users/:id
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/users/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module System / Users
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-095

```text
API Name: Send create-user OTP
Endpoint: /api/v1/admin/users/verification/send-otp
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/users/verification/send-otp
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module System / Users
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
Request: { email }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-096

```text
API Name: Verify create-user OTP
Endpoint: /api/v1/admin/users/verification/verify-otp
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/users/verification/verify-otp
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module System / Users
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
Request: { email, otp, verificationRequestId }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-097

```text
API Name: List roles
Endpoint: /api/v1/admin/roles
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/roles
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Roles
Dashboard Module: Roles
Frontend Caller: RolesPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-098

```text
API Name: List platform config
Endpoint: /api/v1/admin/platform-config
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/platform-config
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module System / Settings
Dashboard Module: System / Settings
Frontend Caller: SettingsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-099

```text
API Name: Update platform config
Endpoint: /api/v1/admin/platform-config/:id
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/platform-config/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module System / Settings
Dashboard Module: System / Settings
Frontend Caller: SettingsPage
Request: { value }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-100

```text
API Name: Workspace config key
Endpoint: /api/v1/admin/platform-config/workspace.:moduleId
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/platform-config/workspace.:moduleId
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Workspace
Dashboard Module: Workspace
Frontend Caller: WorkspaceModulePage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES — GET /platform-config/:key
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-101

```text
API Name: List templates
Endpoint: /api/v1/admin/notifications/templates
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/notifications/templates
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Notifications
Dashboard Module: Notifications
Frontend Caller: NotificationsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-102

```text
API Name: Update template
Endpoint: /api/v1/admin/notifications/templates/:id
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/notifications/templates/:id
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Notifications
Dashboard Module: Notifications
Frontend Caller: NotificationsPage
Request: { active }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-103

```text
API Name: Notification history
Endpoint: /api/v1/admin/notifications/history
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/notifications/history
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Notifications
Dashboard Module: Notifications
Frontend Caller: NotificationsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-104

```text
API Name: Retry notification
Endpoint: /api/v1/admin/notifications/history/:id/retry
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/notifications/history/:id/retry
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Notifications
Dashboard Module: Notifications
Frontend Caller: NotificationsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-105

```text
API Name: Integration health
Endpoint: /api/v1/admin/integrations/health
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/integrations/health
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Integrations
Dashboard Module: Integrations
Frontend Caller: IntegrationsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-106

```text
API Name: Test integration
Endpoint: /api/v1/admin/integrations/:system/test
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/integrations/:system/test
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Integrations
Dashboard Module: Integrations
Frontend Caller: IntegrationsPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-107

```text
API Name: Get notification prefs
Endpoint: /api/v1/admin/app-settings
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/app-settings
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Account
Dashboard Module: Account
Frontend Caller: AccountPage
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```

### DASH-API-108

```text
API Name: Update notification prefs
Endpoint: /api/v1/admin/app-settings
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (see route modules under src/modules)
Route: /api/v1/admin/app-settings
Service: UNKNOWN — REQUIRES VERIFICATION
Repository: UNKNOWN — REQUIRES VERIFICATION
Purpose: Supports Dashboard module Account
Dashboard Module: Account
Frontend Caller: AccountPage
Request: NotificationPrefs — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Admin JWT (except login)
Authorization: admin / super_admin (+ permission gates on some routes)
Database Dependency: MongoDB (native) — UNKNOWN collections — REQUIRES VERIFICATION
Old Backend Dependency: None (no HTTP proxy found)
Usage Status: Used by Dashboard
Migration Status: ACTIVE — NEW BACKEND
Source File: see New Backend notes: YES
Source Line: UNKNOWN — REQUIRES VERIFICATION for exact controller line
```


## Non-Dashboard APIs — Not Part of Dashboard Scope

| Method | Endpoint | Controller | Purpose if known | Reason Excluded |
| --- | --- | --- | --- | --- |
| * | /api/v1/customer/auth/* | auth | Customer OTP/login | Mobile / customer app |
| * | /api/v1/customer/cart/* | cart | Cart | Mobile |
| * | /api/v1/customer/payments/* | payments | Payments | Mobile |
| * | /api/v1/customer/wallet/* | wallet | Wallet | Mobile |
| * | /api/v1/picker/* | picker | Picker workforce app | Picker app |
| * | /api/v1/hhd/* | hhd | Handheld | Device app |
| * | /api/v1/production/* | production | Production plant | Other ops app |
| * | /api/v1/logistics/* | logistics | Logistics | Other app |
| * | /api/v1/merch/* | merch | Merch | Other app |
| * | /api/payment | payment-api | Payment redirects | External gateway |
