# Contract 3 — selorg-backend-v1.2

Answers: **What Old Backend APIs relate to Dashboard?**

## A. Dashboard-related Old Backend APIs

**Live path `Dashboard → Old` or `Dashboard → New → Old`:** none found.

Listed below as **historical parity** for the same Dashboard API IDs (reference for migration completeness).

### DASH-API-001

```text
API Name: Admin login
Endpoint: /api/v1/admin/auth/login (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Authentication
Dashboard Caller: LoginPage / authService.login (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { email|username, password } — UNKNOWN exact field names — REQUIRES VERIFICATION
Response: JWT + admin user — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — admin.routes.ts authRouter POST /login
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-002

```text
API Name: Realtime analytics
Endpoint: /api/v1/admin/analytics/realtime (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Dashboard
Dashboard Caller: DashboardPage / dashboardService (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: RealtimeMetrics — UNKNOWN full schema — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — analytics.routes.ts GET /realtime
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-003

```text
API Name: List admin orders
Endpoint: /api/v1/admin/orders (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Orders
Dashboard Caller: OrdersWorkspacePage / useOrders (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a; query status/limit used by picking
Response: order list — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — admin.routes.ts GET /orders
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-004

```text
API Name: Get admin order
Endpoint: /api/v1/admin/orders/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Orders
Dashboard Caller: OrdersWorkspacePage / order detail (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: order — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-005

```text
API Name: Get order logs
Endpoint: /api/v1/admin/orders/:id/logs (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Orders
Dashboard Caller: orderService.getLogs (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: logs — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — GET /orders/:id/logs
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-006

```text
API Name: Update order status
Endpoint: /api/v1/customer/orders/:id/update-status (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Orders
Dashboard Caller: orderService.updateStatus / cancel (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { status, note? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — order.routes.ts
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-007

```text
API Name: Create admin order
Endpoint: /api/v1/admin/orders (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Orders
Dashboard Caller: orderService.create (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: Admin order input — UNKNOWN — REQUIRES VERIFICATION
Response: order — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — placeOrderOnBehalf
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-008

```text
API Name: Reassign picker
Endpoint: /api/v1/admin/orders/:id/reassign-picker (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore / Picking
Dashboard Caller: PickingQueuePage / pickingService (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { picker }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: NO — not found in selorg-service-development
Migration Status: Frontend already on New Backend; NEW API REQUIRED
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-009

```text
API Name: List products
Endpoint: /api/v1/admin/products (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog
Dashboard Caller: CatalogPage / useCatalog (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a; paged uses page,limit,q
Response: products + optional meta — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — /api/v1/admin/products
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-010

```text
API Name: Create product
Endpoint: /api/v1/admin/products (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog
Dashboard Caller: useCatalog create (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: AdminProductInput — UNKNOWN — REQUIRES VERIFICATION
Response: product — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-011

```text
API Name: Update product
Endpoint: /api/v1/admin/products/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog
Dashboard Caller: useCatalog update / setPublished (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: partial product — UNKNOWN — REQUIRES VERIFICATION
Response: product — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-012

```text
API Name: Delete product
Endpoint: /api/v1/admin/products/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: DELETE
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog
Dashboard Caller: useCatalog delete (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-013

```text
API Name: Bulk upload products
Endpoint: /api/v1/admin/products/bulk-upload (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog
Dashboard Caller: BulkUploadModal (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: FormData file
Response: BulkUploadResult — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-014

```text
API Name: Bulk upload template
Endpoint: /api/v1/admin/products/bulk-upload/template (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog
Dashboard Caller: BulkUploadModal (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: file/template — UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — products.admin.routes.ts
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-015

```text
API Name: List coupons
Endpoint: /api/v1/customer/admin/coupons (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog / Promotions
Dashboard Caller: PromotionsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-016

```text
API Name: Update coupon
Endpoint: /api/v1/customer/admin/coupons/:code (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog / Promotions
Dashboard Caller: PromotionsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-017

```text
API Name: List banners
Endpoint: /api/v1/customer/banners (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog / Promotions
Dashboard Caller: PromotionsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-018

```text
API Name: Revenue analytics
Endpoint: /api/v1/admin/analytics/revenue (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Catalog / Promotions
Dashboard Caller: PromotionsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — analytics GET /revenue
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-019

```text
API Name: List all categories
Endpoint: /api/v1/customer/admin/categories/all (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Categories
Dashboard Caller: CategoryTreePage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-020

```text
API Name: Create category
Endpoint: /api/v1/customer/admin/categories (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Categories
Dashboard Caller: useCategories (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: category fields — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-021

```text
API Name: Update category
Endpoint: /api/v1/customer/admin/categories/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Categories
Dashboard Caller: useCategories (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { isActive } or category fields
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-022

```text
API Name: Delete category
Endpoint: /api/v1/customer/admin/categories/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: DELETE
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Categories
Dashboard Caller: useCategories (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-023

```text
API Name: List customers
Endpoint: /api/v1/admin/customers (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Customers
Dashboard Caller: CustomersPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-024

```text
API Name: Get customer
Endpoint: /api/v1/admin/customers/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Customers
Dashboard Caller: customerService after wallet credit (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-025

```text
API Name: Create customer
Endpoint: /api/v1/admin/customers (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Customers
Dashboard Caller: useCustomers (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-026

```text
API Name: Update customer status
Endpoint: /api/v1/admin/customers/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Customers
Dashboard Caller: useCustomers (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-027

```text
API Name: Credit wallet
Endpoint: /api/v1/admin/customers/:id/wallet/credit (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Customers
Dashboard Caller: useCustomers (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { amount }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-028

```text
API Name: List support tickets
Endpoint: /api/v1/admin/support/tickets (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Support
Dashboard Caller: SupportPage / TicketConsolePage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-029

```text
API Name: Add ticket note
Endpoint: /api/v1/admin/support/tickets/:id/notes (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Support
Dashboard Caller: Support / Ticket console (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { text, internal? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-030

```text
API Name: Assign ticket
Endpoint: /api/v1/admin/support/tickets/:id/assign (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Support
Dashboard Caller: Support / Ticket console (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { agent }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-031

```text
API Name: Update ticket status
Endpoint: /api/v1/admin/support/tickets/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Commerce / Support
Dashboard Caller: Support / Ticket console (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-032

```text
API Name: List CMS pages
Endpoint: /api/v1/customer/admin/cms/pages (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard CMS
Dashboard Caller: ContentPipelinePage / ContentCalendarPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-033

```text
API Name: Update CMS page stage
Endpoint: /api/v1/customer/admin/cms/pages/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard CMS
Dashboard Caller: ContentPipelinePage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { stage }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-034

```text
API Name: List media
Endpoint: /api/v1/customer/admin/cms/media (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard CMS
Dashboard Caller: MediaLibraryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-035

```text
API Name: Delete media
Endpoint: /api/v1/customer/admin/cms/media/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: DELETE
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard CMS
Dashboard Caller: MediaLibraryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-036

```text
API Name: List home sections
Endpoint: /api/v1/customer/admin/home/sections (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard CMS
Dashboard Caller: HomeBuilderPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-037

```text
API Name: Enable/disable home section
Endpoint: /api/v1/customer/admin/home/sections/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard CMS
Dashboard Caller: HomeBuilderPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { enabled }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-038

```text
API Name: Reorder home sections
Endpoint: /api/v1/customer/admin/home/sections/reorder (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard CMS
Dashboard Caller: HomeBuilderPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { direction }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — home.routes.ts
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-039

```text
API Name: List packing queue / bags
Endpoint: /api/v1/darkstore/packing/queue (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore
Dashboard Caller: BagsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-040

```text
API Name: Update bag rack
Endpoint: /api/v1/darkstore/orders/:id/bag-rack (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore
Dashboard Caller: BagsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { rack }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-041

```text
API Name: List stores (merch)
Endpoint: /api/v1/customer/admin/merch/stores (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore
Dashboard Caller: StoresPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-042

```text
API Name: Stock levels
Endpoint: /api/v1/darkstore/inventory/stock-levels (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore
Dashboard Caller: StoreInventoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-043

```text
API Name: List shelves/racks
Endpoint: /api/v1/darkstore/inventory/shelves (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore
Dashboard Caller: RacksPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-044

```text
API Name: Export report (POST)
Endpoint: /api/v1/darkstore/reports/export (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore / Reports
Dashboard Caller: ReportsCatalogPage.handleGenerate (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { type, name }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: PARTIAL — GET /reports/export and POST /analytics/export exist; POST /reports/export NOT found
Migration Status: Frontend already on New Backend; UNKNOWN — VERIFY
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-045

```text
API Name: Inventory report
Endpoint: /api/v1/darkstore/reports/inventory (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore / Reports
Dashboard Caller: ReportsCatalogPage.handleDownload (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-046

```text
API Name: Staff report
Endpoint: /api/v1/darkstore/reports/staff (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore / Reports
Dashboard Caller: ReportsCatalogPage.handleDownload (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-047

```text
API Name: Compliance report
Endpoint: /api/v1/darkstore/reports/compliance (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore / Reports
Dashboard Caller: ReportsCatalogPage.handleDownload (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-048

```text
API Name: Export report (GET)
Endpoint: /api/v1/darkstore/reports/export (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Darkstore / Reports
Dashboard Caller: ReportsCatalogPage.handleDownload (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — GET /reports/export
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-049

```text
API Name: HSD fleet
Endpoint: /api/v1/darkstore/hsd/fleet (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Monitoring
Dashboard Caller: ScannerPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-050

```text
API Name: HSD logs
Endpoint: /api/v1/darkstore/hsd/logs (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Monitoring
Dashboard Caller: ScannerPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-051

```text
API Name: Darkstore audit logs
Endpoint: /api/v1/darkstore/utilities/audit-logs (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Monitoring
Dashboard Caller: ScanHistoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-052

```text
API Name: Admin audit logs
Endpoint: /api/v1/admin/audit/logs (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Monitoring
Dashboard Caller: AuditLogPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-053

```text
API Name: Fraud alerts
Endpoint: /api/v1/admin/fraud/alerts (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Monitoring
Dashboard Caller: ExceptionsTriagePage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-054

```text
API Name: Update fraud alert
Endpoint: /api/v1/admin/fraud/alerts/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Monitoring
Dashboard Caller: ExceptionsTriagePage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { owner }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-055

```text
API Name: Dispatch map riders
Endpoint: /api/v1/rider/dispatch/map/riders (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Riders
Dashboard Caller: RidersLivePage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-056

```text
API Name: List admin riders
Endpoint: /api/v1/admin/riders (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Riders
Dashboard Caller: RidersLivePage / Directory / Approvals (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-057

```text
API Name: Fleet summary
Endpoint: /api/v1/rider/fleet/summary (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Riders
Dashboard Caller: RidersLivePage stats (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — verify exact path
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-058

```text
API Name: Update rider status
Endpoint: /api/v1/admin/riders/:id/status (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Riders / Approvals
Dashboard Caller: Approvals / Directory (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { status, note? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-059

```text
API Name: List pickers
Endpoint: /api/v1/admin/picker/pickers (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce
Dashboard Caller: PickerDirectoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-060

```text
API Name: Update picker status
Endpoint: /api/v1/admin/picker/pickers/:id/status (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce
Dashboard Caller: Directory setStatus (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-061

```text
API Name: Picker assignment
Endpoint: /api/v1/admin/picker/pickers/:id/assignment (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce
Dashboard Caller: RosterPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-062

```text
API Name: Shift change requests
Endpoint: /api/v1/admin/picker/shift-change-requests (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce
Dashboard Caller: RosterPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-063

```text
API Name: Decide shift change
Endpoint: /api/v1/admin/picker/shift-change-requests/:id/decision (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce
Dashboard Caller: RosterPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { decision }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-064

```text
API Name: List picker approvals
Endpoint: /api/v1/admin/picker/approvals (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Approvals
Dashboard Caller: PickerApprovalsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-065

```text
API Name: Decide picker approval
Endpoint: /api/v1/admin/picker/approvals/:id/decision (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Approvals
Dashboard Caller: PickerApprovalsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { decision, note }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: NO — must be implemented on New Backend
Migration Status: Frontend already on New Backend; NEW API REQUIRED
Recommended Action: Implement POST /api/v1/admin/picker/approvals/:id/decision on New Backend (do not retarget Dashboard to Old)
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-066

```text
API Name: Assign reviewer
Endpoint: /api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Approvals
Dashboard Caller: ApprovalWorkspacePage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { reviewer }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: PARTIAL — pathForKind patch; exact reviewer field support UNKNOWN
Migration Status: Frontend already on New Backend; UNKNOWN — VERIFY
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-067

```text
API Name: List shifts
Endpoint: /api/v1/warehouse/staff/shifts (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Shifts
Dashboard Caller: ShiftsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-068

```text
API Name: Get shift
Endpoint: /api/v1/warehouse/staff/shifts/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Shifts
Dashboard Caller: shiftsService.duplicate (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-069

```text
API Name: Create shift
Endpoint: /api/v1/warehouse/staff/shifts (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Shifts
Dashboard Caller: shiftsService.duplicate (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: shift payload — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-070

```text
API Name: Update shift
Endpoint: /api/v1/warehouse/staff/shifts/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Shifts
Dashboard Caller: ShiftsPage activate/update/remove (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: status or patch fields
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-071

```text
API Name: Rider cash payouts
Endpoint: /api/v1/admin/finance/rider-cash/payouts (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Earnings
Dashboard Caller: RiderEarningsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-072

```text
API Name: Picker withdrawals
Endpoint: /api/v1/admin/finance/picker-withdrawals (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Earnings
Dashboard Caller: PickerEarningsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-073

```text
API Name: Approve picker withdrawal
Endpoint: /api/v1/admin/finance/picker-withdrawals/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Earnings
Dashboard Caller: PickerEarningsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-074

```text
API Name: Finance approval decision
Endpoint: /api/v1/admin/finance/approvals/:id/decision (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Earnings
Dashboard Caller: Earnings / EarningRules (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { decision|action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-075

```text
API Name: Vendor payments list
Endpoint: /api/v1/admin/finance/vendor-payments/payments (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Payouts
Dashboard Caller: PayoutsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-076

```text
API Name: Advance vendor payment
Endpoint: /api/v1/admin/finance/vendor-payments/payments/:id/advance (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workforce / Payouts
Dashboard Caller: PayoutsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a or empty
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-077

```text
API Name: Commission slabs
Endpoint: /api/v1/admin/finance/config/commission-slabs (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Earning Rules
Dashboard Caller: EarningRulesPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-078

```text
API Name: List GRNs
Endpoint: /api/v1/warehouse/inbound/grns (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: ReceivingPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-079

```text
API Name: Start GRN
Endpoint: /api/v1/warehouse/inbound/grns/:id/start (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: ReceivingPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-080

```text
API Name: GRN discrepancy
Endpoint: /api/v1/warehouse/inbound/grns/:id/discrepancy (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: ReceivingPage / PutawayAssignPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { action, assigned? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-081

```text
API Name: Complete GRN
Endpoint: /api/v1/warehouse/inbound/grns/:id/complete (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: ReceivingPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-082

```text
API Name: Create QC inspection
Endpoint: /api/v1/warehouse/qc/inspections (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: ReceivingPage sendToQc (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { grnId }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-083

```text
API Name: List putaway tasks
Endpoint: /api/v1/darkstore/inbound/putaway (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: PutawayAssignPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-084

```text
API Name: Assign putaway
Endpoint: /api/v1/darkstore/inbound/putaway/:id/assign (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: PutawayAssignPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { assigned }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-085

```text
API Name: Complete putaway
Endpoint: /api/v1/darkstore/inbound/putaway/:id/complete (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: PutawayAssignPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-086

```text
API Name: List transfers
Endpoint: /api/v1/warehouse/transfers (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: TransfersKanbanPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — verify path vs inventory/transfers
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-087

```text
API Name: Advance transfer
Endpoint: /api/v1/warehouse/transfers/:id/status (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: TransfersKanbanPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — verify exact mount
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-088

```text
API Name: Inventory items
Endpoint: /api/v1/warehouse/inventory/items (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: WarehouseInventoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-089

```text
API Name: Warehouse zones
Endpoint: /api/v1/warehouse/utilities/zones (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Warehouse
Dashboard Caller: WarehouseHierarchyPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-090

```text
API Name: List vendors
Endpoint: /api/v1/admin/vendor/vendors (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Vendors
Dashboard Caller: VendorsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-091

```text
API Name: Update vendor stage
Endpoint: /api/v1/admin/vendor/vendors/:id/stage (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PATCH
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Vendors
Dashboard Caller: VendorsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { stage }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-092

```text
API Name: List admin users
Endpoint: /api/v1/admin/users (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard System / Users
Dashboard Caller: UsersDirectoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-093

```text
API Name: Create admin user
Endpoint: /api/v1/admin/users (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard System / Users
Dashboard Caller: UsersDirectoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-094

```text
API Name: Update admin user
Endpoint: /api/v1/admin/users/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard System / Users
Dashboard Caller: UsersDirectoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-095

```text
API Name: Send create-user OTP
Endpoint: /api/v1/admin/users/verification/send-otp (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard System / Users
Dashboard Caller: UsersDirectoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { email }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-096

```text
API Name: Verify create-user OTP
Endpoint: /api/v1/admin/users/verification/verify-otp (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard System / Users
Dashboard Caller: UsersDirectoryPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { email, otp, verificationRequestId }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-097

```text
API Name: List roles
Endpoint: /api/v1/admin/roles (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Roles
Dashboard Caller: RolesPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-098

```text
API Name: List platform config
Endpoint: /api/v1/admin/platform-config (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard System / Settings
Dashboard Caller: SettingsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-099

```text
API Name: Update platform config
Endpoint: /api/v1/admin/platform-config/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard System / Settings
Dashboard Caller: SettingsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { value }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-100

```text
API Name: Workspace config key
Endpoint: /api/v1/admin/platform-config/workspace.:moduleId (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Workspace
Dashboard Caller: WorkspaceModulePage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES — GET /platform-config/:key
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-101

```text
API Name: List templates
Endpoint: /api/v1/admin/notifications/templates (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Notifications
Dashboard Caller: NotificationsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-102

```text
API Name: Update template
Endpoint: /api/v1/admin/notifications/templates/:id (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Notifications
Dashboard Caller: NotificationsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: { active }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-103

```text
API Name: Notification history
Endpoint: /api/v1/admin/notifications/history (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Notifications
Dashboard Caller: NotificationsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-104

```text
API Name: Retry notification
Endpoint: /api/v1/admin/notifications/history/:id/retry (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Notifications
Dashboard Caller: NotificationsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-105

```text
API Name: Integration health
Endpoint: /api/v1/admin/integrations/health (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Integrations
Dashboard Caller: IntegrationsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-106

```text
API Name: Test integration
Endpoint: /api/v1/admin/integrations/:system/test (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: POST
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Integrations
Dashboard Caller: IntegrationsPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-107

```text
API Name: Get notification prefs
Endpoint: /api/v1/admin/app-settings (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: GET
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Account
Dashboard Caller: AccountPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```

### DASH-API-108

```text
API Name: Update notification prefs
Endpoint: /api/v1/admin/app-settings (legacy path often mirrored under same /api/v1 prefix)
HTTP Method: PUT
Controller: UNKNOWN — REQUIRES VERIFICATION (legacy modular apps under src/admin, darkstore, warehouse, rider, customer-backend)
Route: UNKNOWN — REQUIRES VERIFICATION
Service: UNKNOWN — REQUIRES VERIFICATION
Purpose: Historical equivalent for Dashboard Account
Dashboard Caller: AccountPage (now via New Backend)
New Backend Caller: n/a (no proxy)
Request: NotificationPrefs — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: UNKNOWN — REQUIRES VERIFICATION
Authentication: Legacy admin token — UNKNOWN — REQUIRES VERIFICATION
Database Dependency: MongoDB — UNKNOWN — REQUIRES VERIFICATION
Current Usage: Not called by Dashboard
New Backend Equivalent: YES
Migration Status: Frontend already on New Backend; ACTIVE — NEW BACKEND
Recommended Action: Keep Old Backend only for non-dashboard clients until those migrate; no Dashboard retarget needed
Source File: UNKNOWN — REQUIRES VERIFICATION
Source Line: UNKNOWN — REQUIRES VERIFICATION
```


## Non-Dashboard APIs — Not Part of Dashboard Scope

| Backend | Endpoint area | Reason Excluded |
| --- | --- | --- |
| Old Backend | Customer mobile routes | Mobile app |
| Old Backend | Rider app routes (non-dashboard) | Rider app |
| Old Backend | Picker app routes | Picker app |
| Old Backend | Production / vendor portal / HHD | Other applications |
