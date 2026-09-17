# Dashboard API Contract

### DASH-API-001 — Admin login

```text
API Name: Admin login
Dashboard Module: Authentication
Frontend Caller: LoginPage / authService.login
HTTP Method: POST
Endpoint: /api/v1/admin/auth/login
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: None (returns JWT)
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { email|username, password } — UNKNOWN exact field names — REQUIRES VERIFICATION
Response: JWT + admin user — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — admin.routes.ts authRouter POST /login
Old Backend Dependency: YES — legacy admin auth
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-002 — Realtime analytics

```text
API Name: Realtime analytics
Dashboard Module: Dashboard
Frontend Caller: DashboardPage / dashboardService
HTTP Method: GET
Endpoint: /api/v1/admin/analytics/realtime
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer admin JWT
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: RealtimeMetrics — UNKNOWN full schema — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — analytics.routes.ts GET /realtime
Old Backend Dependency: YES — legacy admin analytics
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-003 — List admin orders

```text
API Name: List admin orders
Dashboard Module: Orders
Frontend Caller: OrdersWorkspacePage / useOrders
HTTP Method: GET
Endpoint: /api/v1/admin/orders
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a; query status/limit used by picking
Response: order list — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — admin.routes.ts GET /orders
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-004 — Get admin order

```text
API Name: Get admin order
Dashboard Module: Orders
Frontend Caller: OrdersWorkspacePage / order detail
HTTP Method: GET
Endpoint: /api/v1/admin/orders/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: order — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-005 — Get order logs

```text
API Name: Get order logs
Dashboard Module: Orders
Frontend Caller: orderService.getLogs
HTTP Method: GET
Endpoint: /api/v1/admin/orders/:id/logs
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: logs — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — GET /orders/:id/logs
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-006 — Update order status

```text
API Name: Update order status
Dashboard Module: Orders
Frontend Caller: orderService.updateStatus / cancel
HTTP Method: PUT
Endpoint: /api/v1/customer/orders/:id/update-status
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { status, note? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — order.routes.ts
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-007 — Create admin order

```text
API Name: Create admin order
Dashboard Module: Orders
Frontend Caller: orderService.create
HTTP Method: POST
Endpoint: /api/v1/admin/orders
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: Admin order input — UNKNOWN — REQUIRES VERIFICATION
Response: order — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — placeOrderOnBehalf
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-008 — Reassign picker

```text
API Name: Reassign picker
Dashboard Module: Darkstore / Picking
Frontend Caller: PickingQueuePage / pickingService
HTTP Method: POST
Endpoint: /api/v1/admin/orders/:id/reassign-picker
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { picker }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: NO — not found in selorg-service-development
Old Backend Dependency: NO matching admin-orders route found (picker shift reassign is unrelated)
Migration Required: Yes / Verify
Status: NEW API REQUIRED
```

### DASH-API-009 — List products

```text
API Name: List products
Dashboard Module: Catalog
Frontend Caller: CatalogPage / useCatalog
HTTP Method: GET
Endpoint: /api/v1/admin/products
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a; paged uses page,limit,q
Response: products + optional meta — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — /api/v1/admin/products
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-010 — Create product

```text
API Name: Create product
Dashboard Module: Catalog
Frontend Caller: useCatalog create
HTTP Method: POST
Endpoint: /api/v1/admin/products
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: AdminProductInput — UNKNOWN — REQUIRES VERIFICATION
Response: product — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-011 — Update product

```text
API Name: Update product
Dashboard Module: Catalog
Frontend Caller: useCatalog update / setPublished
HTTP Method: PUT
Endpoint: /api/v1/admin/products/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: partial product — UNKNOWN — REQUIRES VERIFICATION
Response: product — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-012 — Delete product

```text
API Name: Delete product
Dashboard Module: Catalog
Frontend Caller: useCatalog delete
HTTP Method: DELETE
Endpoint: /api/v1/admin/products/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-013 — Bulk upload products

```text
API Name: Bulk upload products
Dashboard Module: Catalog
Frontend Caller: BulkUploadModal
HTTP Method: POST
Endpoint: /api/v1/admin/products/bulk-upload
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer (multipart)
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: FormData file
Response: BulkUploadResult — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-014 — Bulk upload template

```text
API Name: Bulk upload template
Dashboard Module: Catalog
Frontend Caller: BulkUploadModal
HTTP Method: GET
Endpoint: /api/v1/admin/products/bulk-upload/template
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: file/template — UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — products.admin.routes.ts
Old Backend Dependency: UNKNOWN — REQUIRES VERIFICATION
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-015 — List coupons

```text
API Name: List coupons
Dashboard Module: Catalog / Promotions
Frontend Caller: PromotionsPage
HTTP Method: GET
Endpoint: /api/v1/customer/admin/coupons
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-016 — Update coupon

```text
API Name: Update coupon
Dashboard Module: Catalog / Promotions
Frontend Caller: PromotionsPage
HTTP Method: PUT
Endpoint: /api/v1/customer/admin/coupons/:code
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-017 — List banners

```text
API Name: List banners
Dashboard Module: Catalog / Promotions
Frontend Caller: PromotionsPage
HTTP Method: GET
Endpoint: /api/v1/customer/banners
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer or public — UNKNOWN — REQUIRES VERIFICATION
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-018 — Revenue analytics

```text
API Name: Revenue analytics
Dashboard Module: Catalog / Promotions
Frontend Caller: PromotionsPage
HTTP Method: GET
Endpoint: /api/v1/admin/analytics/revenue
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — analytics GET /revenue
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-019 — List all categories

```text
API Name: List all categories
Dashboard Module: Categories
Frontend Caller: CategoryTreePage
HTTP Method: GET
Endpoint: /api/v1/customer/admin/categories/all
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-020 — Create category

```text
API Name: Create category
Dashboard Module: Categories
Frontend Caller: useCategories
HTTP Method: POST
Endpoint: /api/v1/customer/admin/categories
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: category fields — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-021 — Update category

```text
API Name: Update category
Dashboard Module: Categories
Frontend Caller: useCategories
HTTP Method: PUT
Endpoint: /api/v1/customer/admin/categories/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { isActive } or category fields
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-022 — Delete category

```text
API Name: Delete category
Dashboard Module: Categories
Frontend Caller: useCategories
HTTP Method: DELETE
Endpoint: /api/v1/customer/admin/categories/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-023 — List customers

```text
API Name: List customers
Dashboard Module: Commerce / Customers
Frontend Caller: CustomersPage
HTTP Method: GET
Endpoint: /api/v1/admin/customers
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-024 — Get customer

```text
API Name: Get customer
Dashboard Module: Commerce / Customers
Frontend Caller: customerService after wallet credit
HTTP Method: GET
Endpoint: /api/v1/admin/customers/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-025 — Create customer

```text
API Name: Create customer
Dashboard Module: Commerce / Customers
Frontend Caller: useCustomers
HTTP Method: POST
Endpoint: /api/v1/admin/customers
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-026 — Update customer status

```text
API Name: Update customer status
Dashboard Module: Commerce / Customers
Frontend Caller: useCustomers
HTTP Method: PATCH
Endpoint: /api/v1/admin/customers/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-027 — Credit wallet

```text
API Name: Credit wallet
Dashboard Module: Commerce / Customers
Frontend Caller: useCustomers
HTTP Method: POST
Endpoint: /api/v1/admin/customers/:id/wallet/credit
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { amount }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-028 — List support tickets

```text
API Name: List support tickets
Dashboard Module: Commerce / Support
Frontend Caller: SupportPage / TicketConsolePage
HTTP Method: GET
Endpoint: /api/v1/admin/support/tickets
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-029 — Add ticket note

```text
API Name: Add ticket note
Dashboard Module: Commerce / Support
Frontend Caller: Support / Ticket console
HTTP Method: POST
Endpoint: /api/v1/admin/support/tickets/:id/notes
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { text, internal? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-030 — Assign ticket

```text
API Name: Assign ticket
Dashboard Module: Commerce / Support
Frontend Caller: Support / Ticket console
HTTP Method: POST
Endpoint: /api/v1/admin/support/tickets/:id/assign
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { agent }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-031 — Update ticket status

```text
API Name: Update ticket status
Dashboard Module: Commerce / Support
Frontend Caller: Support / Ticket console
HTTP Method: PATCH
Endpoint: /api/v1/admin/support/tickets/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-032 — List CMS pages

```text
API Name: List CMS pages
Dashboard Module: CMS
Frontend Caller: ContentPipelinePage / ContentCalendarPage
HTTP Method: GET
Endpoint: /api/v1/customer/admin/cms/pages
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-033 — Update CMS page stage

```text
API Name: Update CMS page stage
Dashboard Module: CMS
Frontend Caller: ContentPipelinePage
HTTP Method: PUT
Endpoint: /api/v1/customer/admin/cms/pages/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { stage }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-034 — List media

```text
API Name: List media
Dashboard Module: CMS
Frontend Caller: MediaLibraryPage
HTTP Method: GET
Endpoint: /api/v1/customer/admin/cms/media
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-035 — Delete media

```text
API Name: Delete media
Dashboard Module: CMS
Frontend Caller: MediaLibraryPage
HTTP Method: DELETE
Endpoint: /api/v1/customer/admin/cms/media/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-036 — List home sections

```text
API Name: List home sections
Dashboard Module: CMS
Frontend Caller: HomeBuilderPage
HTTP Method: GET
Endpoint: /api/v1/customer/admin/home/sections
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-037 — Enable/disable home section

```text
API Name: Enable/disable home section
Dashboard Module: CMS
Frontend Caller: HomeBuilderPage
HTTP Method: PUT
Endpoint: /api/v1/customer/admin/home/sections/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { enabled }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-038 — Reorder home sections

```text
API Name: Reorder home sections
Dashboard Module: CMS
Frontend Caller: HomeBuilderPage
HTTP Method: POST
Endpoint: /api/v1/customer/admin/home/sections/reorder
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { direction }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — home.routes.ts
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-039 — List packing queue / bags

```text
API Name: List packing queue / bags
Dashboard Module: Darkstore
Frontend Caller: BagsPage
HTTP Method: GET
Endpoint: /api/v1/darkstore/packing/queue
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-040 — Update bag rack

```text
API Name: Update bag rack
Dashboard Module: Darkstore
Frontend Caller: BagsPage
HTTP Method: PATCH
Endpoint: /api/v1/darkstore/orders/:id/bag-rack
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { rack }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-041 — List stores (merch)

```text
API Name: List stores (merch)
Dashboard Module: Darkstore
Frontend Caller: StoresPage
HTTP Method: GET
Endpoint: /api/v1/customer/admin/merch/stores
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-042 — Stock levels

```text
API Name: Stock levels
Dashboard Module: Darkstore
Frontend Caller: StoreInventoryPage
HTTP Method: GET
Endpoint: /api/v1/darkstore/inventory/stock-levels
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-043 — List shelves/racks

```text
API Name: List shelves/racks
Dashboard Module: Darkstore
Frontend Caller: RacksPage
HTTP Method: GET
Endpoint: /api/v1/darkstore/inventory/shelves
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-044 — Export report (POST)

```text
API Name: Export report (POST)
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleGenerate
HTTP Method: POST
Endpoint: /api/v1/darkstore/reports/export
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { type, name }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: PARTIAL — GET /reports/export and POST /analytics/export exist; POST /reports/export NOT found
Old Backend Dependency: YES — darkstore reports
Migration Required: Yes / Verify
Status: UNKNOWN — VERIFY
```

### DASH-API-045 — Inventory report

```text
API Name: Inventory report
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleDownload
HTTP Method: GET
Endpoint: /api/v1/darkstore/reports/inventory
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-046 — Staff report

```text
API Name: Staff report
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleDownload
HTTP Method: GET
Endpoint: /api/v1/darkstore/reports/staff
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-047 — Compliance report

```text
API Name: Compliance report
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleDownload
HTTP Method: GET
Endpoint: /api/v1/darkstore/reports/compliance
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-048 — Export report (GET)

```text
API Name: Export report (GET)
Dashboard Module: Darkstore / Reports
Frontend Caller: ReportsCatalogPage.handleDownload
HTTP Method: GET
Endpoint: /api/v1/darkstore/reports/export
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — GET /reports/export
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-049 — HSD fleet

```text
API Name: HSD fleet
Dashboard Module: Monitoring
Frontend Caller: ScannerPage
HTTP Method: GET
Endpoint: /api/v1/darkstore/hsd/fleet
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-050 — HSD logs

```text
API Name: HSD logs
Dashboard Module: Monitoring
Frontend Caller: ScannerPage
HTTP Method: GET
Endpoint: /api/v1/darkstore/hsd/logs
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-051 — Darkstore audit logs

```text
API Name: Darkstore audit logs
Dashboard Module: Monitoring
Frontend Caller: ScanHistoryPage
HTTP Method: GET
Endpoint: /api/v1/darkstore/utilities/audit-logs
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-052 — Admin audit logs

```text
API Name: Admin audit logs
Dashboard Module: Monitoring
Frontend Caller: AuditLogPage
HTTP Method: GET
Endpoint: /api/v1/admin/audit/logs
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-053 — Fraud alerts

```text
API Name: Fraud alerts
Dashboard Module: Monitoring
Frontend Caller: ExceptionsTriagePage
HTTP Method: GET
Endpoint: /api/v1/admin/fraud/alerts
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-054 — Update fraud alert

```text
API Name: Update fraud alert
Dashboard Module: Monitoring
Frontend Caller: ExceptionsTriagePage
HTTP Method: PATCH
Endpoint: /api/v1/admin/fraud/alerts/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { owner }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-055 — Dispatch map riders

```text
API Name: Dispatch map riders
Dashboard Module: Riders
Frontend Caller: RidersLivePage
HTTP Method: GET
Endpoint: /api/v1/rider/dispatch/map/riders
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-056 — List admin riders

```text
API Name: List admin riders
Dashboard Module: Riders
Frontend Caller: RidersLivePage / Directory / Approvals
HTTP Method: GET
Endpoint: /api/v1/admin/riders
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-057 — Fleet summary

```text
API Name: Fleet summary
Dashboard Module: Riders
Frontend Caller: RidersLivePage stats
HTTP Method: GET
Endpoint: /api/v1/rider/fleet/summary
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — verify exact path
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-058 — Update rider status

```text
API Name: Update rider status
Dashboard Module: Riders / Approvals
Frontend Caller: Approvals / Directory
HTTP Method: PATCH
Endpoint: /api/v1/admin/riders/:id/status
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { status, note? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-059 — List pickers

```text
API Name: List pickers
Dashboard Module: Workforce
Frontend Caller: PickerDirectoryPage
HTTP Method: GET
Endpoint: /api/v1/admin/picker/pickers
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-060 — Update picker status

```text
API Name: Update picker status
Dashboard Module: Workforce
Frontend Caller: Directory setStatus
HTTP Method: PATCH
Endpoint: /api/v1/admin/picker/pickers/:id/status
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-061 — Picker assignment

```text
API Name: Picker assignment
Dashboard Module: Workforce
Frontend Caller: RosterPage
HTTP Method: PATCH
Endpoint: /api/v1/admin/picker/pickers/:id/assignment
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-062 — Shift change requests

```text
API Name: Shift change requests
Dashboard Module: Workforce
Frontend Caller: RosterPage
HTTP Method: GET
Endpoint: /api/v1/admin/picker/shift-change-requests
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-063 — Decide shift change

```text
API Name: Decide shift change
Dashboard Module: Workforce
Frontend Caller: RosterPage
HTTP Method: POST
Endpoint: /api/v1/admin/picker/shift-change-requests/:id/decision
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { decision }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-064 — List picker approvals

```text
API Name: List picker approvals
Dashboard Module: Approvals
Frontend Caller: PickerApprovalsPage
HTTP Method: GET
Endpoint: /api/v1/admin/picker/approvals
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-065 — Decide picker approval

```text
API Name: Decide picker approval
Dashboard Module: Approvals
Frontend Caller: PickerApprovalsPage
HTTP Method: POST
Endpoint: /api/v1/admin/picker/approvals/:id/decision
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { decision, note }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: NO — decision route missing (GET /approvals stub only)
Old Backend Dependency: Reference only (path/shape differ)
Migration Required: Yes
Status: NEW API REQUIRED
```

```text
API Name: Assign reviewer
Dashboard Module: Approvals
Frontend Caller: ApprovalWorkspacePage
HTTP Method: PATCH
Endpoint: /api/v1/admin/picker/approvals/:id OR /api/v1/admin/riders/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { reviewer }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: PARTIAL — pathForKind patch; exact reviewer field support UNKNOWN
Old Backend Dependency: UNKNOWN — REQUIRES VERIFICATION
Migration Required: Yes / Verify
Status: UNKNOWN — VERIFY
```

### DASH-API-067 — List shifts

```text
API Name: List shifts
Dashboard Module: Workforce / Shifts
Frontend Caller: ShiftsPage
HTTP Method: GET
Endpoint: /api/v1/warehouse/staff/shifts
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-068 — Get shift

```text
API Name: Get shift
Dashboard Module: Workforce / Shifts
Frontend Caller: shiftsService.duplicate
HTTP Method: GET
Endpoint: /api/v1/warehouse/staff/shifts/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-069 — Create shift

```text
API Name: Create shift
Dashboard Module: Workforce / Shifts
Frontend Caller: shiftsService.duplicate
HTTP Method: POST
Endpoint: /api/v1/warehouse/staff/shifts
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: shift payload — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-070 — Update shift

```text
API Name: Update shift
Dashboard Module: Workforce / Shifts
Frontend Caller: ShiftsPage activate/update/remove
HTTP Method: PUT
Endpoint: /api/v1/warehouse/staff/shifts/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: status or patch fields
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-071 — Rider cash payouts

```text
API Name: Rider cash payouts
Dashboard Module: Workforce / Earnings
Frontend Caller: RiderEarningsPage
HTTP Method: GET
Endpoint: /api/v1/admin/finance/rider-cash/payouts
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-072 — Picker withdrawals

```text
API Name: Picker withdrawals
Dashboard Module: Workforce / Earnings
Frontend Caller: PickerEarningsPage
HTTP Method: GET
Endpoint: /api/v1/admin/finance/picker-withdrawals
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-073 — Approve picker withdrawal

```text
API Name: Approve picker withdrawal
Dashboard Module: Workforce / Earnings
Frontend Caller: PickerEarningsPage
HTTP Method: PATCH
Endpoint: /api/v1/admin/finance/picker-withdrawals/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-074 — Finance approval decision

```text
API Name: Finance approval decision
Dashboard Module: Workforce / Earnings
Frontend Caller: Earnings / EarningRules
HTTP Method: POST
Endpoint: /api/v1/admin/finance/approvals/:id/decision
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { decision|action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-075 — Vendor payments list

```text
API Name: Vendor payments list
Dashboard Module: Workforce / Payouts
Frontend Caller: PayoutsPage
HTTP Method: GET
Endpoint: /api/v1/admin/finance/vendor-payments/payments
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-076 — Advance vendor payment

```text
API Name: Advance vendor payment
Dashboard Module: Workforce / Payouts
Frontend Caller: PayoutsPage
HTTP Method: POST
Endpoint: /api/v1/admin/finance/vendor-payments/payments/:id/advance
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a or empty
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-077 — Commission slabs

```text
API Name: Commission slabs
Dashboard Module: Earning Rules
Frontend Caller: EarningRulesPage
HTTP Method: GET
Endpoint: /api/v1/admin/finance/config/commission-slabs
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-078 — List GRNs

```text
API Name: List GRNs
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage
HTTP Method: GET
Endpoint: /api/v1/warehouse/inbound/grns
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-079 — Start GRN

```text
API Name: Start GRN
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage
HTTP Method: POST
Endpoint: /api/v1/warehouse/inbound/grns/:id/start
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-080 — GRN discrepancy

```text
API Name: GRN discrepancy
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage / PutawayAssignPage
HTTP Method: POST
Endpoint: /api/v1/warehouse/inbound/grns/:id/discrepancy
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { action, assigned? }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-081 — Complete GRN

```text
API Name: Complete GRN
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage
HTTP Method: POST
Endpoint: /api/v1/warehouse/inbound/grns/:id/complete
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-082 — Create QC inspection

```text
API Name: Create QC inspection
Dashboard Module: Warehouse
Frontend Caller: ReceivingPage sendToQc
HTTP Method: POST
Endpoint: /api/v1/warehouse/qc/inspections
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { grnId }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-083 — List putaway tasks

```text
API Name: List putaway tasks
Dashboard Module: Warehouse
Frontend Caller: PutawayAssignPage
HTTP Method: GET
Endpoint: /api/v1/darkstore/inbound/putaway
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-084 — Assign putaway

```text
API Name: Assign putaway
Dashboard Module: Warehouse
Frontend Caller: PutawayAssignPage
HTTP Method: POST
Endpoint: /api/v1/darkstore/inbound/putaway/:id/assign
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { assigned }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-085 — Complete putaway

```text
API Name: Complete putaway
Dashboard Module: Warehouse
Frontend Caller: PutawayAssignPage
HTTP Method: POST
Endpoint: /api/v1/darkstore/inbound/putaway/:id/complete
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-086 — List transfers

```text
API Name: List transfers
Dashboard Module: Warehouse
Frontend Caller: TransfersKanbanPage
HTTP Method: GET
Endpoint: /api/v1/warehouse/transfers
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — verify path vs inventory/transfers
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-087 — Advance transfer

```text
API Name: Advance transfer
Dashboard Module: Warehouse
Frontend Caller: TransfersKanbanPage
HTTP Method: PUT
Endpoint: /api/v1/warehouse/transfers/:id/status
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { action }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — verify exact mount
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-088 — Inventory items

```text
API Name: Inventory items
Dashboard Module: Warehouse
Frontend Caller: WarehouseInventoryPage
HTTP Method: GET
Endpoint: /api/v1/warehouse/inventory/items
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-089 — Warehouse zones

```text
API Name: Warehouse zones
Dashboard Module: Warehouse
Frontend Caller: WarehouseHierarchyPage
HTTP Method: GET
Endpoint: /api/v1/warehouse/utilities/zones
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-090 — List vendors

```text
API Name: List vendors
Dashboard Module: Vendors
Frontend Caller: VendorsPage
HTTP Method: GET
Endpoint: /api/v1/admin/vendor/vendors
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-091 — Update vendor stage

```text
API Name: Update vendor stage
Dashboard Module: Vendors
Frontend Caller: VendorsPage
HTTP Method: PATCH
Endpoint: /api/v1/admin/vendor/vendors/:id/stage
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { stage }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-092 — List admin users

```text
API Name: List admin users
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
HTTP Method: GET
Endpoint: /api/v1/admin/users
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-093 — Create admin user

```text
API Name: Create admin user
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
HTTP Method: POST
Endpoint: /api/v1/admin/users
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-094 — Update admin user

```text
API Name: Update admin user
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
HTTP Method: PUT
Endpoint: /api/v1/admin/users/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { status }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-095 — Send create-user OTP

```text
API Name: Send create-user OTP
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
HTTP Method: POST
Endpoint: /api/v1/admin/users/verification/send-otp
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { email }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-096 — Verify create-user OTP

```text
API Name: Verify create-user OTP
Dashboard Module: System / Users
Frontend Caller: UsersDirectoryPage
HTTP Method: POST
Endpoint: /api/v1/admin/users/verification/verify-otp
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { email, otp, verificationRequestId }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-097 — List roles

```text
API Name: List roles
Dashboard Module: Roles
Frontend Caller: RolesPage
HTTP Method: GET
Endpoint: /api/v1/admin/roles
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-098 — List platform config

```text
API Name: List platform config
Dashboard Module: System / Settings
Frontend Caller: SettingsPage
HTTP Method: GET
Endpoint: /api/v1/admin/platform-config
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-099 — Update platform config

```text
API Name: Update platform config
Dashboard Module: System / Settings
Frontend Caller: SettingsPage
HTTP Method: PUT
Endpoint: /api/v1/admin/platform-config/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { value }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-100 — Workspace config key

```text
API Name: Workspace config key
Dashboard Module: Workspace
Frontend Caller: WorkspaceModulePage
HTTP Method: GET
Endpoint: /api/v1/admin/platform-config/workspace.:moduleId
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES — GET /platform-config/:key
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-101 — List templates

```text
API Name: List templates
Dashboard Module: Notifications
Frontend Caller: NotificationsPage
HTTP Method: GET
Endpoint: /api/v1/admin/notifications/templates
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-102 — Update template

```text
API Name: Update template
Dashboard Module: Notifications
Frontend Caller: NotificationsPage
HTTP Method: PUT
Endpoint: /api/v1/admin/notifications/templates/:id
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: { active }
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-103 — Notification history

```text
API Name: Notification history
Dashboard Module: Notifications
Frontend Caller: NotificationsPage
HTTP Method: GET
Endpoint: /api/v1/admin/notifications/history
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-104 — Retry notification

```text
API Name: Retry notification
Dashboard Module: Notifications
Frontend Caller: NotificationsPage
HTTP Method: POST
Endpoint: /api/v1/admin/notifications/history/:id/retry
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-105 — Integration health

```text
API Name: Integration health
Dashboard Module: Integrations
Frontend Caller: IntegrationsPage
HTTP Method: GET
Endpoint: /api/v1/admin/integrations/health
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-106 — Test integration

```text
API Name: Test integration
Dashboard Module: Integrations
Frontend Caller: IntegrationsPage
HTTP Method: POST
Endpoint: /api/v1/admin/integrations/:system/test
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-107 — Get notification prefs

```text
API Name: Get notification prefs
Dashboard Module: Account
Frontend Caller: AccountPage
HTTP Method: GET
Endpoint: /api/v1/admin/app-settings
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: n/a
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

### DASH-API-108 — Update notification prefs

```text
API Name: Update notification prefs
Dashboard Module: Account
Frontend Caller: AccountPage
HTTP Method: PUT
Endpoint: /api/v1/admin/app-settings
Current Backend: New Backend (selorg-service-development :3333)
Target Backend: New Backend
Authentication: Bearer
Path Parameters: derived from path template (:id etc.) — UNKNOWN exact names — REQUIRES VERIFICATION where not literal
Query Parameters: UNKNOWN — REQUIRES VERIFICATION (except products page/limit/q; orders status/limit)
Request Body: NotificationPrefs — UNKNOWN — REQUIRES VERIFICATION
Response: UNKNOWN — REQUIRES VERIFICATION
Error Responses: apiClient throws Error(message) on !ok; 401 clears token — UNKNOWN full error schema — REQUIRES VERIFICATION
New Backend Available: YES
Old Backend Dependency: YES
Migration Required: No
Status: ACTIVE — NEW BACKEND
```

