# Selorg Admin Dashboard — Full User Workflow Reference

> **Platform**: Selorg quick-commerce admin panel  
> **Roles**: Super Admin · Operations Admin · Warehouse Manager · Dark Store Manager · Rider Manager · Customer Support · Finance Admin · Catalog Manager  
> **API base**: `/api/v1/admin/`

---

## Table of Contents

1. [Authentication](#1-authentication)
2. [Command Centre — Operations Dashboard](#2-command-centre--operations-dashboard)
3. [Order Management](#3-order-management)
   - 3.1 [Orders](#31-orders)
   - 3.2 [Picking](#32-picking)
   - 3.3 [Bags & Packing](#33-bags--packing)
4. [Customers](#4-customers)
   - 4.1 [Customer Directory](#41-customer-directory)
   - 4.2 [Support Tickets & FAQs](#42-support-tickets--faqs)
   - 4.3 [Returns & Refunds](#43-returns--refunds)
   - 4.4 [Payments & Finance](#44-payments--finance)
5. [Catalog & Content](#5-catalog--content)
   - 5.1 [Products](#51-products)
   - 5.2 [Categories](#52-categories)
   - 5.3 [Promotions](#53-promotions)
   - 5.4 [Content Pipeline](#54-content-pipeline)
   - 5.5 [Home Page Builder](#55-home-page-builder)
   - 5.6 [Media Library](#56-media-library)
   - 5.7 [Content Calendar](#57-content-calendar)
   - 5.8 [Master Sheet](#58-master-sheet)
6. [Dark Stores](#6-dark-stores)
   - 6.1 [Dark Store Network](#61-dark-store-network)
   - 6.2 [Store Directory](#62-store-directory)
   - 6.3 [Store Inventory](#63-store-inventory)
   - 6.4 [Store Users](#64-store-users)
   - 6.5 [Store Products](#65-store-products)
   - 6.6 [Store Orders](#66-store-orders)
   - 6.7 [Goods Requests (Dark Store)](#67-goods-requests-dark-store)
   - 6.8 [Staging Racks](#68-staging-racks)
   - 6.9 [Inbound to Store](#69-inbound-to-store)
   - 6.10 [Store Stock Audit](#610-store-stock-audit)
7. [Warehouse Management](#7-warehouse-management)
   - 7.1 [Warehouses](#71-warehouses)
   - 7.2 [Warehouse Products](#72-warehouse-products)
   - 7.3 [Central Warehouse](#73-central-warehouse)
   - 7.4 [Warehouse Inventory](#74-warehouse-inventory)
   - 7.5 [Receiving (GRN)](#75-receiving-grn)
   - 7.6 [Expected Stock (ASN)](#76-expected-stock-asn)
   - 7.7 [Putaway](#77-putaway)
   - 7.8 [Goods Requests (Warehouse)](#78-goods-requests-warehouse)
   - 7.9 [Store Transfers](#79-store-transfers)
   - 7.10 [Warehouse Transfers](#710-warehouse-transfers)
   - 7.11 [Transfer Approvals](#711-transfer-approvals)
   - 7.12 [Warehouse Audit](#712-warehouse-audit)
   - 7.13 [Warehouse Users](#713-warehouse-users)
   - 7.14 [Vendors](#714-vendors)
8. [Bulk Orders](#8-bulk-orders)
   - 8.1 [Bulk Orders](#81-bulk-orders)
   - 8.2 [Load Planning](#82-load-planning)
   - 8.3 [Consignment Tracking](#83-consignment-tracking)
   - 8.4 [Vehicle Fleet](#84-vehicle-fleet)
9. [Delivery](#9-delivery)
   - 9.1 [Riders & Live](#91-riders--live)
   - 9.2 [Live Deliveries](#92-live-deliveries)
   - 9.3 [Bulk Delivery Board](#93-bulk-delivery-board)
   - 9.4 [Bulk Order Queue](#94-bulk-order-queue)
   - 9.5 [Delivery Batches](#95-delivery-batches)
   - 9.6 [Route Planning](#96-route-planning)
   - 9.7 [Live Vehicle Tracking](#97-live-vehicle-tracking)
   - 9.8 [Vehicle Operators](#98-vehicle-operators)
   - 9.9 [Delivery Exceptions](#99-delivery-exceptions)
   - 9.10 [Zones & Maps](#910-zones--maps)
10. [Workforce](#10-workforce)
    - 10.1 [Rider Approvals](#101-rider-approvals)
    - 10.2 [Picker Approvals](#102-picker-approvals)
    - 10.3 [Rider Directory](#103-rider-directory)
    - 10.4 [Picker Directory](#104-picker-directory)
    - 10.5 [Rider Earnings](#105-rider-earnings)
    - 10.6 [Picker Earnings](#106-picker-earnings)
    - 10.7 [Earning Rules](#107-earning-rules)
    - 10.8 [Shift Templates](#108-shift-templates)
    - 10.9 [Roster & Assignment](#109-roster--assignment)
    - 10.10 [Rider Support](#1010-rider-support)
    - 10.11 [Picker Support](#1011-picker-support)
11. [Monitoring](#11-monitoring)
    - 11.1 [Exception Centre](#111-exception-centre)
    - 11.2 [Scanner Operations](#112-scanner-operations)
    - 11.3 [Barcode Registry](#113-barcode-registry)
    - 11.4 [Alerts & Notifications](#114-alerts--notifications)
    - 11.5 [Audit Logs](#115-audit-logs)
12. [Analytics & Reports](#12-analytics--reports)
13. [System Administration](#13-system-administration)
    - 13.1 [Users Directory](#131-users-directory)
    - 13.2 [Roles & Permissions](#132-roles--permissions)
    - 13.3 [Settings](#133-settings)
    - 13.4 [Integrations](#134-integrations)
14. [Account Settings](#14-account-settings)
15. [Role Access Matrix](#15-role-access-matrix)
16. [API Endpoint Reference](#16-api-endpoint-reference)

---

## 1. Authentication

**Route**: `/login` → `/otp`  
**API**: `POST /api/v1/admin/auth/login` → `POST /api/v1/admin/auth/otp/verify`

### Login Flow

1. Admin opens the login page and enters **email** + **password**.
2. On success, the backend sends an OTP to the registered email/phone.
3. Admin enters the **6-digit OTP** on the OTP page.
4. On OTP verification, a JWT session token is stored and the user is redirected to `/dashboard`.
5. Session is stored in `sessionStore` (Zustand); the `role` field controls which nav groups are visible.

### Two-Factor Requirement

Roles with `twoFactorEnabled: true` (Super Admin, Operations Admin, Warehouse Manager, Finance Admin, Customer Support) are required to have 2FA. Setting can be toggled from **Account Settings → Security**.

### Session Expiry

Expired tokens redirect back to `/login`. The `apiClient` handles `401` responses globally by clearing the session store and navigating to login.

---

## 2. Command Centre — Operations Dashboard

**Route**: `/dashboard`  
**Roles**: All  
**API**: `GET /api/v1/admin/dashboard?range=<7d|30d|90d>`

### Overview

The dashboard is the operational nerve centre. It aggregates live KPIs, order flow charts, live alerts, store ops status, and supply/delivery panels in a single view.

### Workflow

1. **Select time range** — toggle between **7 days**, **30 days**, or **90 days** using the range chips. Default is 30 days.
2. **Hero KPIs** — top row shows: Total orders, GMV, Average order value, On-time delivery %, Active riders, Active dark stores.
3. **KPI Strip** — secondary metrics: Picking queue, Packing, Ready for dispatch, On delivery, SLA breaches, Open exceptions.
4. **Order Flow Chart** — hourly orders bar chart. Hover to see order count by hour. Changes with selected range.
5. **Live Alerts** — right panel shows real-time alerts: SLA breaches, payment failures, rider unavailability. Each alert links to the relevant module.
6. **Store Ops Table** — per-dark-store row showing pending orders, active pickers, riders online, and current SLA.
7. **Supply & Delivery Panels** — warehouse inbound status and delivery completion rates.

### Key Actions

| Action | Result |
|--------|--------|
| Click an alert | Navigates to the relevant module (exceptions, orders, riders) |
| Click a store row | Opens the dark store detail |
| Change range chip | Re-fetches dashboard data for that window |

---

## 3. Order Management

### 3.1 Orders

**Route**: `/orders` · `/orders/:orderId`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager, Customer Support, Warehouse Manager  
**API**: `GET /api/v1/admin/orders`, `PATCH /api/v1/admin/orders/:id/stage`, `POST /api/v1/admin/orders`

#### Workflow

1. **Order list** (left panel) — filters by status: All · Picking · Packing · Ready · Out for delivery · Delivered · Exception. Also filter by date and free-text search (order ID, customer, store, rider).
2. **Click an order** — right panel shows full order detail: stage stepper, fulfilment chain, item table, action panel.
3. **Stage Stepper** — shows the current stage visually: Received → Picking → Packing → Ready → Dispatched → Delivered.
4. **Advance Stage** — "Advance to next stage" button calls `PATCH /orders/:id/stage`. Requires `edit` permission on `orders`.
5. **Order Actions** (action panel at bottom):

| Action | API call | Permission needed |
|--------|----------|-------------------|
| Cancel order | `PATCH /orders/:id/cancel` | `delete` |
| Reassign store | `PATCH /orders/:id/reassign-store` | `edit` |
| Reassign rider | `PATCH /orders/:id/reassign-rider` | `assign` |
| Flag exception | `POST /orders/:id/exception` | `edit` |
| Refund | `POST /orders/:id/refund` | `refund` |
| Export CSV | Opens download URL | `export` |

6. **Place Order** — "+ Place order" button (top right) opens modal: select customer, store, items, address. Calls `POST /api/v1/admin/orders`.
7. **Order Log** — timeline of all state changes, visible in order detail.

#### Status Colour Codes

| Status | Colour |
|--------|--------|
| Picking | Amber |
| Packing | Blue |
| Ready | Green |
| Out for delivery | Blue |
| Delivered | Green |
| Exception | Red |

---

### 3.2 Picking

**Route**: `/picking`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager, Warehouse Manager  
**API**: `GET /api/v1/admin/picking/orders?date=<YYYY-MM-DD>`, `PATCH /api/v1/admin/picking/orders/:id/reassign`

#### Workflow

1. **Filters** — date picker (default: today), store filter, picker filter, status filter. Clear button resets all.
2. **KPI Strip** — Pending picking · Pending packing · Ready counts derived from current data.
3. **Tabs**: Picking queue · Packing · Picker performance · Exceptions.
4. **Picking queue tab** — progress cards per order showing: order ID, store, assigned picker, start time, elapsed time, items picked / total (progress bar with colour coding: green = 100%, amber = ≥50%, red = <50%).
5. **Reassign picker** — if user has `assign` permission, each card shows "Reassign picker" button. Picks the next available picker from the live picker list. Calls `PATCH /picking/orders/:id/reassign`.
6. **Packing tab** — same card layout, no reassign button.
7. **Picker performance tab** — computed from live order data: per-picker summary of orders, items, accuracy %. Auto-derived, no separate API call.
8. **Exceptions tab** — cards where status indicates a problem. Shows picked/total and elapsed time.

---

### 3.3 Bags & Packing

**Route**: `/bags`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager  
**API**: `GET /api/v1/admin/bags?date=<YYYY-MM-DD>`, `PATCH /api/v1/admin/bags/:id/rack`

#### Workflow

1. **KPI Strip** — Bags being picked · Awaiting rack placement · Bags racked · Ready for rider · Product scan success % · Barcode exceptions.
2. **Flow Strip** — visual process: Pick → Scan items → Seal bag → Rack → Rider collect.
3. **Tabs**: Bag queue · Awaiting rack · Racked · Exceptions.
4. **Bag card** — shows: bag ID, store, order ID, picker, item scan progress (scanned/total), elapsed time, badge.
5. **Mark racked** — places a bag on the suggested staging rack (e.g. DS01-R01). Calls `PATCH /bags/:id/rack`. Requires `edit` permission.
6. **Exceptions tab** — bags with scan errors or mismatches.

---

## 4. Customers

### 4.1 Customer Directory

**Route**: `/customers`  
**Roles**: Super Admin, Customer Support, Finance Admin, Operations Admin  
**API**: `GET /api/v1/admin/customers`, `POST /api/v1/admin/customers`, `PATCH /api/v1/admin/customers/:id/wallet`, `PATCH /api/v1/admin/customers/:id/status`

#### Workflow

1. **KPI Strip** — Total customers · Active · Wallet float · Open tickets.
2. **Tabs**: All · Active · Wallet users · Flagged.
3. **Search** — real-time filter by name, phone, or email.
4. **Customer card** — shows: name, phone/email, orders count, wallet balance, last order, tickets, status badge.
5. **Expand customer** — click to open detail sidebar: order history, activity timeline, wallet transaction log, ticket list.
6. **Credit wallet** — opens "Add credit" form. Enter amount + reason. Calls `PATCH /customers/:id/wallet`. Requires `edit` permission.
7. **Suspend/activate** — changes customer status. Calls `PATCH /customers/:id/status`. Requires `edit` permission.
8. **Create customer** — "+ Add customer" (top right). Opens form: name, phone, email, address. Calls `POST /customers`. Requires `create` permission.

---

### 4.2 Support Tickets & FAQs

**Route**: `/support`  
**Roles**: Super Admin, Customer Support, Operations Admin  
**API**: `GET /api/v1/admin/support/tickets`, `POST /tickets/:id/notes`, `PATCH /tickets/:id`, `POST /tickets/:id/assign`, `GET/POST/PATCH/DELETE /api/v1/admin/support/faqs`

#### Ticket Workflow

1. **KPI Strip** — Open · In progress · Escalated · Resolved today.
2. **Tabs**: Open tickets · Escalations · Resolved · FAQs.
3. **Ticket list** — columns: ticket #, customer, order, issue, channel, agent, age, status.
4. **Open ticket detail** — click any ticket to see thread. Compose a reply at the bottom and click **Send**. Calls `POST /tickets/:id/notes` with `{content, type: "reply"}`.
5. **Change status** — status dropdown (Open → In progress → Resolved → Closed). Calls `PATCH /tickets/:id`.
6. **Assign agent** — agent dropdown (Latha S., Arjun P., Divya M., Nisha R.). Calls `POST /tickets/:id/assign`.
7. **Internal note** — toggle "Internal" before sending to mark a note as internal (not visible to customer).

#### Status Flow

`Open` → `In progress` → `Waiting on customer` → `Resolved` → `Closed`  
Escalated tickets take a parallel path with `red` badge.

#### FAQ Workflow

1. Navigate to **FAQs** tab.
2. **FAQ table** — shows: question, category, display order, active status, edit/delete actions.
3. **Add FAQ** — "+ Add FAQ" button opens dialog. Fill: question, answer (textarea), category (dropdown), display order (number), active toggle.
4. **Edit FAQ** — pencil icon on any row. Same dialog pre-filled.
5. **Delete FAQ** — trash icon triggers confirmation dialog. Confirmed deletion calls `DELETE /faqs/:id`.
6. All changes persist to `POST/PATCH/DELETE /api/v1/admin/support/faqs`.

---

### 4.3 Returns & Refunds

**Route**: `/returns`  
**Roles**: Super Admin, Customer Support, Finance Admin, Operations Admin  
**API**: `GET /api/v1/admin/returns/refunds`, `GET /returns/refunds/summary`, `PATCH /returns/refunds/:id/approve`, `PATCH /returns/refunds/:id/reject`, `PATCH /returns/refunds/:id/process`

#### Workflow

1. **KPI Strip** — Total refunds · Pending · Approved · Completed · Rejected (derived from summary API).
2. **Tabs**: All · Pending · Approved · Completed · Rejected.
3. **Refund list** — columns: refund ID, order #, customer name, reason, amount, channel, date, status.
4. **Approve refund** — "Approve" button on pending rows. Calls `PATCH /refunds/:id/approve`. Requires `refund` permission.
5. **Reject refund** — "Reject" button. Calls `PATCH /refunds/:id/reject`.
6. **Process refund** — "Process" button on approved rows. Calls `PATCH /refunds/:id/process`. Triggers actual payment reversal.
7. **Channel labels** — Support · Self-service · Ops · Auto (auto-approved for missing items).

#### Refund Status Colours

| Status | Colour |
|--------|--------|
| Pending | Amber |
| Approved | Blue |
| Completed / Processed | Green |
| Rejected | Red |

---

### 4.4 Payments & Finance

**Route**: `/payments`  
**Roles**: Super Admin, Finance Admin  
**API**: `GET /api/v1/admin/finance/payments`, `GET /finance/payments/summary`

#### Workflow

1. **KPI Strip** — Total received today · Pending settlements · Failed payment rate % · Failed payment count.
2. **Tabs**: All · UPI · Card · COD · Net Banking · Wallet.
3. **Payment list** — columns: payment ID, customer, order #, amount, method, gateway ref, date, status.
4. **Status badges** — Success (green) · Pending (amber) · Failed (red) · Processing (blue).
5. **Filters** — filter by method type tab. Currently read-only view; exports handled via Analytics module.

---

## 5. Catalog & Content

### 5.1 Products

**Route**: `/catalog`  
**Roles**: Super Admin, Catalog Manager, Operations Admin  
**API**: `GET/POST /api/v1/admin/catalog/products`, `PATCH/DELETE /catalog/products/:id`

#### Workflow

1. **KPI Strip** — Total SKUs · Active · Out of stock · Pending review.
2. **Tabs**: All products · Active · Draft · Archived · Pending review.
3. **Search & filter** — search by name/SKU, filter by category.
4. **Product list** — image thumbnail, SKU, name, category, price, stock, status.
5. **Add product** — opens multi-section form: basic info, pricing, images, attributes, inventory.
6. **Edit product** — inline edit or open full edit modal.
7. **Archive / activate** — status toggle. Archived products are hidden from customer app.
8. **Bulk import** — Master Sheet module (see 5.8) handles bulk CSV upload.

---

### 5.2 Categories

**Route**: `/categories`  
**Roles**: Super Admin, Catalog Manager, Operations Admin  
**API**: `GET/POST /api/v1/admin/catalog/categories`, `PATCH/DELETE /catalog/categories/:id`

#### Workflow

1. **Tree view** — displays category hierarchy (L1 → L2 → L3). Expandable nodes.
2. **Add category** — "+ Add" at any level. Enter name, slug, display order, parent, active status.
3. **Edit** — inline rename or open edit panel. Reorder via drag-and-drop.
4. **Deactivate** — removes from customer-facing navigation while preserving products.
5. **Badge count** — shows number of products per category.

---

### 5.3 Promotions

**Route**: `/promotions`  
**Roles**: Super Admin, Catalog Manager, Operations Admin  
**API**: `GET/POST /api/v1/admin/promotions`, `PATCH/DELETE /promotions/:id`

#### Workflow

1. **KPI Strip** — Active promotions · Scheduled · Expired · Total discount amount this month.
2. **Tabs**: Active · Scheduled · Ended · All.
3. **Promotion card** — shows: name, type (discount/coupon/BOGO), value, validity window, usage count, status.
4. **Create promotion** — enter name, type, discount value, min order, validity, usage limit, applicable products/categories.
5. **Activate / Pause / End** — lifecycle actions with instant API call.
6. **Clone** — creates a duplicate with "Copy of" prefix for re-use.

---

### 5.4 Content Pipeline

**Route**: `/cms`  
**Roles**: Super Admin, Catalog Manager, Operations Admin  
**API**: `GET/POST /api/v1/admin/cms/content`, `PATCH /cms/content/:id`

#### Workflow

1. **KPI Strip** — In progress · Awaiting review · Scheduled · Published today.
2. **Tabs**: In progress · Review queue · Scheduled · Published.
3. **Content card** — title, type (banner/story/push), assigned to, due date, status badge.
4. **Advance stage** — "Send to review" → "Approve & schedule" → "Publish" buttons on cards.
5. **Edit content** — opens rich-text / media editor.
6. **Reject** — sends back to In progress with a rejection note.

---

### 5.5 Home Page Builder

**Route**: `/cms-home`  
**Roles**: Super Admin, Catalog Manager  
**API**: `GET/POST /api/v1/admin/cms/home-page`

#### Workflow

1. **Section list** — hero banner, category strip, offer carousel, featured products, story strip.
2. **Drag to reorder** — change section positions.
3. **Edit section** — click to open section editor. Add/remove items, set images, deep links.
4. **Preview** — live preview pane (mobile/desktop toggle).
5. **Publish** — saves layout as the active home page config. Requires `approve` permission.

---

### 5.6 Media Library

**Route**: `/cms-media`  
**Roles**: Super Admin, Catalog Manager  
**API**: `GET /api/v1/admin/cms/media`, `POST /cms/media/upload`, `DELETE /cms/media/:id`

#### Workflow

1. **Grid view** — thumbnails of all uploaded images/videos.
2. **Upload** — drag-and-drop or click to upload. Accepted types: JPG, PNG, WebP, MP4.
3. **Search** — search by filename or tag.
4. **Copy URL** — click any asset to copy its CDN URL for use in content.
5. **Delete** — trash icon with confirmation. Removes from CDN.
6. **Folders** — optional folder organisation by campaign, category, season.

---

### 5.7 Content Calendar

**Route**: `/cms-cal`  
**Roles**: Super Admin, Catalog Manager, Operations Admin  
**API**: `GET /api/v1/admin/cms/calendar`

#### Workflow

1. **Monthly calendar view** — each day shows scheduled content items (banners, campaigns, push notifications).
2. **Click a day** — expands to list all scheduled items for that day.
3. **Click an item** — navigates to the Content Pipeline item for editing.
4. **Quick-add** — add a new content item directly from a calendar date cell.

---

### 5.8 Master Sheet

**Route**: `/mastersheet`  
**Roles**: Super Admin, Catalog Manager  
**API**: `GET /api/v1/admin/catalog/master-sheet`, `POST /catalog/master-sheet/import`

#### Workflow

1. **Spreadsheet-style view** — all products in a tabular grid with inline editing.
2. **Download template** — download blank CSV template for bulk product import.
3. **Upload CSV** — upload filled template. Backend validates and shows row-level errors.
4. **Fix errors** — rows with errors highlighted in red with tooltip descriptions.
5. **Confirm import** — after validation passes, confirm to push all rows to the product catalog.
6. **Export current** — export all current products as CSV/Excel.

---

## 6. Dark Stores

### 6.1 Dark Store Network

**Route**: `/ds-overview`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager, Warehouse Manager  
**API**: `GET /api/v1/admin/darkstores`

#### Workflow

1. **Network map** — visual map showing all dark store locations with status pins (green = active, amber = low stock, red = offline).
2. **Store cards** — each card shows: store code, name, zone, active pickers, pending orders, fill rate, last inbound.
3. **Click a store** — opens store detail with tabs: Overview · Inventory · Orders · Users · Transfers.
4. **KPIs** — Total stores · Active · Low stock · Offline.

---

### 6.2 Store Directory

**Route**: `/stores`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager, Warehouse Manager  
**API**: `GET/POST /api/v1/admin/stores`, `PATCH /stores/:id/status`

#### Workflow

1. **List view** — store code, name, city, zone, capacity, current fill %, manager, status.
2. **Add store** — "+ New store" opens form: name, code, address, zone, capacity, manager assignment.
3. **Edit / Deactivate** — edit form or status toggle.
4. **Search** — filter by name, code, or city.

---

### 6.3 Store Inventory

**Route**: `/store-inv`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager  
**API**: `GET /api/v1/admin/darkstores/:id/inventory`, `PATCH /darkstores/:id/inventory/:sku/adjust`

#### Workflow

1. **Store selector** — dropdown to select which dark store to view.
2. **Inventory table** — SKU, product name, category, current stock, reserved, available, reorder level, last updated.
3. **Adjust stock** — enter delta (+ or -) with reason code (damage, recount, theft, etc.). Calls `PATCH /inventory/:sku/adjust`.
4. **Low stock alerts** — rows highlighted amber when stock < reorder level.
5. **Export** — export current store inventory as CSV.

---

### 6.4 Store Users

**Route**: `/ds-users`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager  
**API**: `GET /api/v1/admin/darkstores/:id/users`, `POST /darkstores/:id/users`, `PATCH /darkstores/:id/users/:uid/status`

#### Workflow

1. **User list** — name, role (picker/manager/supervisor), shift, status, last active.
2. **Invite user** — enter email, select role, assign shift template.
3. **Deactivate** — removes portal access; historical records preserved.
4. **Role change** — dropdown inline edit.

---

### 6.5 Store Products

**Route**: `/ds-products`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager  
**API**: `GET /api/v1/admin/darkstores/:id/products`

#### Workflow

1. **Product list for the store** — SKU, name, rack location, stock, status.
2. **Enable/disable product** — toggle product visibility for this store specifically (override central catalog).
3. **Set rack location** — assign or update the rack/bin for each SKU.

---

### 6.6 Store Orders

**Route**: `/ds-orders`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager  
**API**: `GET /api/v1/admin/darkstores/:id/orders`

#### Workflow

1. **Store selector** — choose store.
2. **Order list** — order ID, customer, items, status, assigned picker, ETA.
3. **Filter by status** — Picking · Packing · Ready · Dispatched.
4. **Click order** — opens order summary. Links to main Orders module for full management.

---

### 6.7 Goods Requests (Dark Store)

**Route**: `/ds-request`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager  
**API**: `GET /api/v1/admin/darkstores/goods-requests`, `POST /darkstores/goods-requests`, `PATCH /goods-requests/:id/status`

#### Workflow

1. **Request list** — dark store, SKUs requested, quantity, urgency, current status (Pending · Approved · Dispatched · Delivered).
2. **Create request** — select store, add SKUs + quantities, set urgency, notes.
3. **Track** — each request shows warehouse fulfillment progress.
4. **Cancel** — cancel a pending request before warehouse approval.

---

### 6.8 Staging Racks

**Route**: `/racks`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager  
**API**: `GET /api/v1/admin/racks`, `PATCH /racks/:id/status`

#### Workflow

1. **Rack grid** — visual grid of all staging racks per store. Each rack cell shows: rack ID, status (Empty/In use/Reserved), bag IDs placed on it.
2. **Tabs**: All racks · In use · Empty · Reserved.
3. **Mark available** — set a rack back to available after rider collection.
4. **Reserve rack** — pre-assign for an incoming bag.
5. **Scan history** — click a rack to see its scan event history.

---

### 6.9 Inbound to Store

**Route**: `/ds-receive`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager, Warehouse Manager  
**API**: `GET /api/v1/admin/darkstores/inbound`, `PATCH /darkstores/inbound/:id/receive`

#### Workflow

1. **Inbound list** — transfer ID, from warehouse, SKUs, expected qty, status (In transit · Arrived · Verified · Putaway).
2. **Mark arrived** — confirm physical arrival at store dock.
3. **Verify quantities** — enter actual received quantities per SKU. System flags discrepancies.
4. **Putaway** — assign each SKU to a rack/bin location.

---

### 6.10 Store Stock Audit

**Route**: `/ds-audit`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager, Warehouse Manager  
**API**: `GET /api/v1/admin/darkstores/:id/audit`

#### Workflow

1. **Audit sessions list** — date, store, initiated by, SKUs counted, discrepancies, status.
2. **Start audit** — create new audit session. System captures snapshot of current stock.
3. **Count entry** — enter physical count per SKU. System auto-calculates variance.
4. **Resolve discrepancies** — mark as explained (damage, theft, input error) or flag for investigation.
5. **Close audit** — finalises counts and updates inventory.

---

## 7. Warehouse Management

### 7.1 Warehouses

**Route**: `/wh-create`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET/POST /api/v1/admin/warehouses`, `PATCH/DELETE /warehouses/:id`

#### Workflow

1. **Warehouse list** — code, name, city, total capacity (pallets/sqft), active zones, manager, status.
2. **Create warehouse** — name, address, city, type (central/regional), capacity, manager.
3. **Edit / Deactivate** — status toggle deactivates receiving and dispatch.

---

### 7.2 Warehouse Products

**Route**: `/wh-products`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouses/:id/products`

#### Workflow

1. **Product catalogue specific to the warehouse** — SKU, name, bin location, stock levels, last movement date.
2. **Assign bin** — map SKUs to specific rack/bin addresses.
3. **Transfer eligibility** — flag SKUs available for dark store transfer.

---

### 7.3 Central Warehouse

**Route**: `/wh`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouse/overview`

#### Workflow

1. **Dashboard-style overview** — capacity utilization, inbound queue, outbound queue, zone temperatures, active staff count.
2. **Zone cards** — each storage zone shows SKU count, fill %, temperature (for cold chain), last audit date.
3. **Quick links** — jump to Receiving, Transfers, Inventory, or Putaway.

---

### 7.4 Warehouse Inventory

**Route**: `/wh-inv`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouse/inventory`, `PATCH /warehouse/inventory/:sku/adjust`

#### Workflow

1. **Inventory table** — SKU, product name, bin, stock qty, reserved, available, incoming, last movement.
2. **Search & filter** — by SKU, name, zone, low stock.
3. **Adjust stock** — manual delta with reason (receiving error, damage, audit correction).
4. **Stock movement log** — click any row to see full movement history.
5. **Export** — CSV/Excel with current stock snapshot.

---

### 7.5 Receiving (GRN)

**Route**: `/inbound`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/grns`, `POST /grns`, `PATCH /grns/:id/start`, `PATCH /grns/:id/verify-qty`, `PATCH /grns/:id/qc`, `PATCH /grns/:id/accept`, `PATCH /grns/:id/reject`, `POST /grns/:id/debit-note`, `POST /grns/:id/generate`

#### GRN Stage Flow

`Expected` → `Receiving` → `Qty verified` → `Quality check` → `Accepted/Rejected` → `GRN generated`

#### Workflow

1. **GRN list** — reference #, supplier, SKU count, expected qty, received qty, accepted, rejected, status.
2. **Start receiving** — click "Start" on an expected GRN. Changes status to Receiving.
3. **Verify quantities** — enter actual received quantities. System computes variance vs purchase order.
4. **Send to QC** — passes GRN to quality check stage.
5. **Accept** — accept the GRN. Stock is added to warehouse inventory.
6. **Reject** — reject partial or full shipment. Supplier is notified.
7. **Raise debit note** — for short shipments or damaged goods. Creates financial document for vendor reconciliation.
8. **Generate GRN** — finalise and generate the Goods Receipt Note PDF.
9. **View toggle** — switch between workspace card view and list table view.

---

### 7.6 Expected Stock (ASN)

**Route**: `/inbound-asn`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET/POST /api/v1/admin/asns`, `PATCH /asns/:id`

#### Workflow

1. **ASN list** — ASN #, vendor, ETA, SKU count, value, status (Scheduled · In transit · Arrived · Closed).
2. **Create ASN** — select vendor, add line items (SKU + expected qty), set ETA, add notes.
3. **Mark arrived** — confirms physical arrival; triggers GRN creation.
4. **Edit / Cancel** — update ETA or quantities before arrival.

---

### 7.7 Putaway

**Route**: `/putaway`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouse/putaway`, `PATCH /warehouse/putaway/:id/assign`, `PATCH /warehouse/putaway/:id/complete`

#### Workflow

1. **Putaway queue** — items awaiting bin assignment after receiving.
2. **Assign bin** — system suggests a bin based on product category and zone rules. Operator confirms or overrides.
3. **Mark complete** — scanner operator scans item + bin barcode to confirm placement.
4. **Putaway accuracy** — KPI showing % of items placed in correct bin first time.

---

### 7.8 Goods Requests (Warehouse)

**Route**: `/wh-approvals`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouse/goods-requests`, `PATCH /goods-requests/:id/approve`, `PATCH /goods-requests/:id/reject`

#### Workflow

1. **Pending requests list** — dark store, SKUs, quantities, urgency, requesting manager, age.
2. **Approve** — triggers pick/pack workflow. Creates an outbound transfer.
3. **Reject** — reject with reason note. Dark store manager is notified.
4. **Partial approve** — approve partial quantities if full stock not available.
5. **History tab** — approved/rejected/fulfilled requests.

---

### 7.9 Store Transfers

**Route**: `/transfers`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/transfers`, `POST /transfers`, `PATCH /transfers/:id/status`

#### Workflow

1. **Kanban view** — columns per transfer stage: Requested → Approved → Picking → Packed → Dispatched → Received.
2. **List view** — toggle to table. Columns: transfer ID, destination store, priority, dates, status.
3. **Create transfer** — select destination store, add SKUs + quantities, set priority (High/Normal/Low).
4. **Advance stage** — "Move forward" button progresses transfer through the kanban. Requires `approve` permission for Approved stage.
5. **Priority colours** — High (red) · Normal (blue) · Low (grey).

---

### 7.10 Warehouse Transfers

**Route**: `/wh-transfer`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouse/transfers`

#### Workflow

1. **Warehouse-to-warehouse transfers** — between multiple warehouses (regional distribution).
2. **Same kanban/list view** as Store Transfers but scoped to warehouse-level movements.
3. **Transfer stages**: Requested → Approved → In transit → Received → Reconciled.

---

### 7.11 Transfer Approvals

**Route**: `/wh-transfer-approve`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouse/transfers/pending`, `PATCH /warehouse/transfers/:id/approve`, `PATCH /warehouse/transfers/:id/reject`

#### Workflow

1. **Approval queue** — pending transfers that need a warehouse manager sign-off.
2. **Review details** — SKUs, quantities, source, destination, requestor, urgency.
3. **Approve** — marks transfer as approved and queues it for picking.
4. **Reject with reason** — requestor is notified with the rejection note.

---

### 7.12 Warehouse Audit

**Route**: `/wh-audit`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouse/audit`

#### Workflow

Same flow as [Store Stock Audit (6.10)](#610-store-stock-audit) but scoped to the warehouse. Counts individual bins rather than store-wide SKUs.

---

### 7.13 Warehouse Users

**Route**: `/wh-users`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET /api/v1/admin/warehouse/users`, `POST /warehouse/users`, `PATCH /warehouse/users/:id/status`

#### Workflow

1. **User list** — name, role (operator/supervisor/manager), shift, assigned zone, status.
2. **Invite / Add** — email + role + zone assignment.
3. **Deactivate** — revokes access.

---

### 7.14 Vendors

**Route**: `/vendors`  
**Roles**: Super Admin, Operations Admin, Warehouse Manager  
**API**: `GET/POST /api/v1/admin/vendors`, `PATCH/DELETE /vendors/:id`

#### Workflow

1. **Vendor list** — code, company name, contact person, phone, email, payment terms, active SKU count, status.
2. **Add vendor** — name, GSTIN, address, contact, payment terms, bank details.
3. **Edit / Deactivate** — edit form or status toggle.
4. **Vendor detail** — click to see: linked SKUs, recent POs, debit notes, payment history.
5. **Search** — by name, code, or GSTIN.

---

## 8. Bulk Orders

### 8.1 Bulk Orders

**Route**: `/bulk-orders`  
**Roles**: Super Admin, Operations Admin, Dark Store Manager, Rider Manager, Finance Admin  
**API**: `GET /api/v1/admin/bulk-orders`

#### Workflow

1. **Order list** — bulk order ID, corporate client, SKU count, total value, destination(s), status.
2. **Tabs**: Pending · Processing · Dispatched · Delivered · Cancelled.
3. **Order detail** — full line-item breakdown, delivery addresses, special instructions.
4. **Approve** — approve a pending bulk order to move to processing.

---

### 8.2 Load Planning

**Route**: `/bulk-dispatch`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: `GET /api/v1/admin/bulk-orders/dispatch`

#### Workflow

1. **Dispatch board** — approved bulk orders pending vehicle assignment.
2. **Assign vehicle** — select a vehicle and driver from available fleet.
3. **Load plan** — system generates an optimised load plan (items per vehicle, route order).
4. **Confirm dispatch** — generates manifest and updates bulk order status to Dispatched.

---

### 8.3 Consignment Tracking

**Route**: `/bulk-track`  
**Roles**: Super Admin, Operations Admin, Rider Manager, Finance Admin  
**API**: `GET /api/v1/admin/bulk-orders/tracking`

#### Workflow

1. **Consignment list** — consignment #, bulk order ref, vehicle, driver, origin, destination, ETA, status.
2. **Live location** — map view showing current vehicle position (updates every 30s).
3. **Event log** — timeline of scan events (departed, in transit, arrived, delivered, exception).
4. **Delivery confirmation** — mark delivered upon customer sign-off.

---

### 8.4 Vehicle Fleet

**Route**: `/vehicles`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: `GET/POST /api/v1/admin/vehicle-types`, `PATCH/DELETE /vehicle-types/:id`

#### Workflow

1. **Vehicle type list** — code, name, description, sort order, status. Code column in monospace.
2. **Add vehicle type** — form: code, name, description, sort order, active toggle.
3. **Edit / Deactivate** — inline edit. Deactivating hides from dispatch assignment.
4. **Search** — filter by code or name.

---

## 9. Delivery

### 9.1 Riders & Live

**Route**: `/riders`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: `GET /api/v1/admin/riders/live`, `GET /riders/directory`, `GET /riders/stats`, `GET /riders/performance`, `GET /riders/earnings`, `GET /riders/incidents`

#### Tabs

**Live deliveries** · **Live GPS** · **Rider directory** · **Performance** · **Earnings** · **Incidents**

#### Live Deliveries Workflow

1. **KPI Strip** — Riders online · On delivery · Available · Delayed · Unassigned orders · On-time %.
2. **Fleet map** (left) — SVG zone map with rider pins. Click a pin to select.
3. **Rider detail card** — hub, current order, zone, ETA, vehicle, rating.
4. **Quick actions** on selected rider: Assign order · Reassign order · Call rider · Mark on break · Approve settlement · Raise incident.
5. **Delivery queue** (right) — scrollable list of all live riders with status badges. Click to select on map.

#### Live GPS Workflow

1. Real GPS coordinates streamed via WebSocket (`useLiveRiderPositions` hook).
2. Map shows actual latitude/longitude markers.
3. If no riders are transmitting: "No riders currently transmitting GPS" message.

#### Rider Directory

Table: Rider · Hub · Phone · Zone · KYC · Vehicle · Rating · Status.

#### Performance Tab

Table: Rider · Hub · Deliveries · Accept rate · On-time · Avg time · Rating · Status.

#### Earnings Tab

Table: Rider · Hub · Base · Incentive · Deduction · Net · Cycle · Status.

#### Incidents Tab

Table: Incident ID · Rider · Type · Order · Zone · Detail · Age · Status.

---

### 9.2 Live Deliveries

**Route**: `/deliveries`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: `GET /api/v1/admin/deliveries/live`

Real-time delivery map showing all active deliveries across all dark stores. Aggregated view vs the per-rider view in Riders & Live.

---

### 9.3 Bulk Delivery Board

**Route**: `/bd-overview`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: Workspace config from `bd-overview`

Overview dashboard for all bulk deliveries. KPIs, status distribution, delivery timeline chart.

---

### 9.4 Bulk Order Queue

**Route**: `/bd-queue`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: Workspace config from `bd-queue`

Queue of bulk orders awaiting rider/vehicle assignment. Prioritised list with urgency flags.

---

### 9.5 Delivery Batches

**Route**: `/bd-batches`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: Workspace config from `bd-batches`

Groups of bulk orders batched into a single delivery run. Shows batch ID, order count, assigned vehicle, ETA, status.

---

### 9.6 Route Planning

**Route**: `/bd-route`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: Workspace config from `bd-route`

Route optimisation for bulk delivery batches. Displays sequence of stops, estimated time, total distance.

---

### 9.7 Live Vehicle Tracking

**Route**: `/bd-track`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: Workspace config from `bd-track`

Real-time GPS map for bulk delivery vehicles. Shows current location, next stop, ETA, exceptions.

---

### 9.8 Vehicle Operators

**Route**: `/bd-ops`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: Workspace config from `bd-ops`

List of drivers/operators assigned to bulk deliveries. Name, vehicle, current route, shift status, contact.

---

### 9.9 Delivery Exceptions

**Route**: `/bd-exceptions`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: Workspace config from `bd-exceptions`

Exceptions specific to bulk deliveries: missed stops, vehicle breakdowns, customer rejections. Links to Exception Centre for triage.

---

### 9.10 Zones & Maps

**Route**: `/zones`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: `GET/POST /api/v1/admin/zones`, `PATCH/DELETE /zones/:id`, `GET /api/v1/admin/cities`

#### Workflow

1. **Zone table** — colour dot, name, code, city, type (delivery/coverage/restricted), area, dark store count, status.
2. **Search & filter** — search by name/code; filter by city and status.
3. **Add zone** — form: name, code, city (dropdown from `/api/v1/admin/cities`), zone type, status, colour picker, coverage area.
4. **Edit zone** — same form, pre-filled.
5. **Deactivate** — confirmation dialog. Deactivated zones are hidden from rider assignment.
6. **City filter** — multi-city operations can filter zones per city.

#### Zone Types

| Type | Meaning |
|------|---------|
| Delivery | Active delivery coverage |
| Coverage | Planned expansion area |
| Restricted | No-delivery zone |

---

## 10. Workforce

### 10.1 Rider Approvals

**Route**: `/rider-approvals`  
**Roles**: Super Admin, Operations Admin, Rider Manager  
**API**: `GET /api/v1/admin/rider-applications`, `PATCH /rider-applications/:id/status`, `PATCH /rider-applications/:id` (assign reviewer), `GET /rider-applications/:id/documents`, `PATCH /rider-applications/:id/documents/:docId/review`, `PATCH /rider-applications/:id/face-verification/override`

#### Application Stage Flow

`Unassigned` → `Under review` → `Vehicle check` → `Documents required` / `SLA breached` → `Approved` / `Rejected`

#### Workflow

1. **Application list** — applicant name, applied time, zone, KYC status, vehicle status, reviewer, status badge.
2. **Filter tabs** — Unassigned · Under review · Vehicle check · Docs required · SLA breached · Approved · Rejected.
3. **Open application** — click to open the full Approval Workspace.

#### Approval Workspace

4. **Documents tab** — view uploaded documents (Aadhaar, PAN, driving licence, RC, insurance). Each document has:
   - **Approve doc** — `PATCH /:id/documents/:docId/review` with `{action: "approve"}`
   - **Reject doc** — `PATCH /:id/documents/:docId/review` with `{action: "reject", rejectionReason}`
5. **Face verification** — preview selfie vs Aadhaar photo. **Override approve/reject** available: `PATCH /:id/face-verification/override`.
6. **Action decisions** (right panel):
   - **Approve** — sets status to `approved`
   - **Reject** — sets status to `rejected` with note
   - **Start review** — sets status to `under_review`
   - **Request docs** — sets status to `docs_required`
   - All decisions include a note/reason field
7. **Assign reviewer** — select from available reviewers: `GET /:id/available-reviewers`
8. **Action log** — full timeline of all actions: `GET /:id/action-logs`
9. **Request information** — send a custom information request to the applicant: `POST /:id/request-info`

---

### 10.2 Picker Approvals

**Route**: `/picker-approvals`  
**Roles**: Super Admin, Operations Admin  
**API**: `GET /api/v1/admin/picker/approvals`, `PUT /picker/pickers/:id/approve`, `PUT /picker/pickers/:id/reject`, `PATCH /picker/pickers/:id/status`

Same Approval Workspace as Rider Approvals, scoped to picker applicants. API endpoints differ:
- Approve: `PUT /picker/pickers/:id/approve`
- Reject: `PUT /picker/pickers/:id/reject`
- Status change: `PATCH /picker/pickers/:id/status`
- Documents: `GET/PATCH /picker/pickers/:id/documents/:docId/review`

---

### 10.3 Rider Directory

**Route**: `/rider-dir`  
**Roles**: Super Admin, Operations Admin, Rider Manager, Finance Admin, Customer Support  
**API**: `GET /api/v1/admin/riders`, `PATCH /riders/:id/status`

#### Workflow

1. **Tabs**: All · On delivery · Available · Suspended · Offline.
2. **Rider card** — name, zone, phone, vehicle, deliveries count, on-time %, rating, status.
3. **Status change** — Activate / Suspend / Block inline. Calls `PATCH /riders/:id/status`.
4. **Rider detail** — click to open full profile: documents, earnings history, incident history, KYC documents.
5. **Search** — by name, phone, zone.

---

### 10.4 Picker Directory

**Route**: `/picker-dir`  
**Roles**: Super Admin, Operations Admin, Rider Manager, Finance Admin, Customer Support  
**API**: `GET /api/v1/admin/picker/pickers`, `PATCH /picker/pickers/:id/status`

Same structure as Rider Directory, scoped to pickers. Location field shows dark store instead of zone.

---

### 10.5 Rider Earnings

**Route**: `/rider-earn`  
**Roles**: Super Admin, Operations Admin, Rider Manager, Finance Admin  
**API**: Workspace config via `GET /api/v1/admin/platform-config/workspace.rider-earn`

Earnings summary per rider: Base pay · Incentives · Deductions · Net pay · Payout cycle · Status.  
Tabs: Current cycle · History · Disputes.

---

### 10.6 Picker Earnings

**Route**: `/picker-earn`  
**Roles**: Super Admin, Operations Admin, Finance Admin  
**API**: Workspace config via `GET /api/v1/admin/platform-config/workspace.picker-earn`

Same structure as Rider Earnings, scoped to pickers.

---

### 10.7 Earning Rules

**Route**: `/earn-rules`  
**Roles**: Super Admin, Operations Admin, Finance Admin  
**API**: `GET/POST /api/v1/admin/earning-rules`, `PATCH/DELETE /earning-rules/:id`, `PATCH /earning-rules/:id/activate`

#### Workflow

1. **Rule list** — rule name, applies to (Rider/Picker), type (base/incentive/deduction), trigger condition, value, effective date, status.
2. **Create rule** — name, type, worker type, condition (e.g. deliveries > 20/day = +₹50), effective date range.
3. **Activate / Deactivate** — toggle a rule on or off without deleting.
4. **Edit** — change rule parameters (takes effect from next payout cycle).
5. **Delete** — permanently remove a draft rule.
6. **Preview impact** — estimate how a new rule affects current worker pool (if API supports it).

---

### 10.8 Shift Templates

**Route**: `/shifts`  
**Roles**: Super Admin, Operations Admin, Rider Manager, Finance Admin  
**API**: `GET/POST /api/v1/admin/shifts`, `PATCH /shifts/:id`, `PATCH /shifts/:id/activate`, `POST /shifts/:id/duplicate`, `DELETE /shifts/:id`

#### Workflow

1. **KPI Strip** — Total templates · Active · Picker shifts · Rider shifts · Draft.
2. **Tabs**: All templates · Picker shifts · Rider shifts · Draft & retired.
3. **Shift card** — name, applies to (Picker/Rider), hours, days, break time, headcount target, scope, status.
4. **Create shift** — form: name, type, hours (e.g. "09:00–17:00"), days (Mon–Sun), break time, headcount target, scope (specific store or all).
5. **Activate** — "Activate" button (play icon). Makes template available for rostering.
6. **Duplicate** — clone with "Copy of" prefix to create variants.
7. **Edit** — update any field except if shift is currently active and has assigned staff (shows warning).
8. **Delete** — only for Draft status.

#### Shift Status Flow

`Draft` → `Active` → `Retired`

---

### 10.9 Roster & Assignment

**Route**: `/roster`  
**Roles**: Super Admin, Operations Admin, Rider Manager, Finance Admin  
**API**: `GET /api/v1/admin/roster`, `POST /roster/:shiftId/assign`, `DELETE /roster/:shiftId/remove/:workerId`, `POST /roster/fill-gap`, `GET /roster/available-pickers`

#### Workflow

1. **KPI Strip** — Rostered today · Confirmed · Unfilled · No-shows · Swap requests · Fill rate %.
2. **Date selector** — choose roster date.
3. **Shift columns** — each active shift template is a column. Assigned workers shown as chips.
4. **Fill gap** — "Fill gap" button auto-assigns an available picker to a shift with open headcount. Calls `POST /roster/fill-gap`.
5. **Assign manually** — "+ Assign" opens available pickers list. Select picker → calls `POST /roster/:shiftId/assign`.
6. **Remove** — "×" on a picker chip. Calls `DELETE /roster/:shiftId/remove/:workerId`.
7. **Swap requests** — shows any pending swap requests between workers. Approve or deny.
8. **No-show marking** — mark a rostered worker as no-show after shift start time.
9. **Available pickers** — fetched from `GET /roster/available-pickers`. Shows name, current shift status, preference match.

---

### 10.10 Rider Support

**Route**: `/rider-support`  
**Roles**: Super Admin, Operations Admin, Rider Manager, Customer Support  
**API**: Ticket console scoped to rider support

Support ticket console for rider-reported issues: payment disputes, app crashes, vehicle issues, policy queries. Same ticket thread UI as Customer Support (4.2) but filtered to rider tickets.

---

### 10.11 Picker Support

**Route**: `/picker-support`  
**Roles**: Super Admin, Operations Admin, Customer Support  
**API**: Ticket console scoped to picker support

Support ticket console for picker-reported issues. Same structure as Rider Support.

---

## 11. Monitoring

### 11.1 Exception Centre

**Route**: `/exceptions`  
**Roles**: All  
**API**: `GET /api/v1/admin/exceptions`, `PATCH /exceptions/:id/assign`

#### Severity Classification

| Severity | Keywords / Criteria |
|----------|---------------------|
| Critical | SLA breached, payment failed, order stuck |
| High | Missing item, delayed delivery, wrong item |
| Medium | All others |

#### Workflow

1. **KPI Strip** — Total open · Critical · SLA breached · Average resolution time.
2. **Tabs**: All open · Payment · Delivery · Picking / packing · Order stuck · Resolved.
3. **View toggle** — Workspace (grouped by severity) or List (flat table).
4. **Exception card** — ID, status badge, raised time, owner, order, store, type. Left border colour indicates severity.
5. **Assign to me** — single-click self-assign. Calls `PATCH /exceptions/:id/assign` with `{owner: currentUser}`.
6. **Reassign** — "Reassign ⋯" dropdown populated from unique owners in current exception pool.
7. **Click exception** → opens detail view:
   - **Severity pill** + current status
   - **What should have happened** vs **What actually happened** compare panel
   - **Resolution path** ladder: Detected → Triaged → Investigating → Action taken → Resolved → Audited
   - **Context** grid: order, store, type, raised time, owner, age
   - **Secondary actions**: Retry payment · Reassign picker · Reassign rider · Notify customer · Issue refund · Escalate
   - **Event sequence** timeline
   - **Jump to source** links: order detail, dark store, owner queue
8. **Mark resolved** — "Mark resolved" button on detail view. Closes the exception.

---

### 11.2 Scanner Operations

**Route**: `/scanner`  
**Roles**: All  
**API**: `GET /api/v1/admin/scanner/sessions`, `POST /scanner/sessions`

#### Workflow

1. **Active scan sessions** — device ID, location, operator, items scanned today, last scan time.
2. **Session detail** — scan event log for a specific device.
3. **Start session** — register a new scan session for a device at a location.
4. **Force close** — end a stale session.

---

### 11.3 Barcode Registry

**Route**: `/barcodes`  
**Roles**: All  
**API**: Workspace config from `barcodes` module

#### Tabs

**Bag Labels** · **Product Codes** · **Shelf Labels** · **Scanner Devices**

#### Workflow

1. **KPI Strip** — Total barcodes: 8,412 · Bag labels: 5,204 · Product codes: 2,841 · Shelf labels: 367 · Unassigned: 14 · Duplicates: 3.
2. **Bag Labels** — list of all bag label barcodes, status (assigned/unassigned), last scanned.
3. **Product Codes** — SKU–barcode mappings. Duplicate detection highlighted in red.
4. **Shelf Labels** — rack/bin label registry. Assign/reassign to physical locations.
5. **Scanner Devices** — registered handheld scanners with serial number, location, last ping, battery.

---

### 11.4 Alerts & Notifications

**Route**: `/notifications`  
**Roles**: All  
**API**: `GET /api/v1/admin/notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`

#### Workflow

1. **Alert list** — icon, title, description, module source, timestamp, read/unread state.
2. **Filter tabs** — All · Unread · Orders · Inventory · Riders · System.
3. **Mark read** — click to mark individual notification as read. "Mark all read" button.
4. **Navigate to source** — each notification links to the relevant module/record.
5. **Alert types** — SLA breach, payment failure, low stock, rider offline, system error, new application.

---

### 11.5 Audit Logs

**Route**: `/audit`  
**Roles**: All  
**API**: `GET /api/v1/admin/audit-logs?tab=<tab>`

#### Workflow

1. **Hint card** — reminder that logs are immutable; you can flag or export, not edit.
2. **KPI Strip** — Total events · Admin actions · System events · Flagged.
3. **Tabs**: All events · Admin actions · System events · Flagged · Exports.
4. **Event list** — timestamp, actor (user/system), action, module, record ID, IP address, result.
5. **Filter** — by date range, actor, module, action type.
6. **Flag event** — mark a suspicious event for review.
7. **Export** — download filtered log as CSV. Exports themselves are logged as audit events.

---

## 12. Analytics & Reports

**Routes**: `/rpt-overall` · `/rpt-sales` · `/rpt-ops` · `/rpt-people` · `/rpt-customer` · `/reports`  
**Roles**: All  
**API**: `GET /api/v1/admin/analytics/*`, `GET /analytics/export?format=csv&range=<range>&report=<type>`

### Time Ranges

All report pages share a range selector: **24h · 7d · 30d · 90d**

### 12.1 Overall Report (`/rpt-overall`)

**KPIs**: Total Revenue · Total Orders · Average Order Value · Repeat customer rate  
**Sections**:
- Financial summary (revenue, GMV, refunds, net revenue)
- Revenue breakdown by channel/store/category

**Export**: Click "Export CSV" → downloads financial summary CSV via `GET /analytics/export?format=csv&range=...&report=financial-summary`

### 12.2 Sales Report (`/rpt-sales`)

**API**: `GET /api/v1/admin/analytics/sales`  
**Content**: Revenue by dark store · Top SKUs · Category performance · Promo redemption · Hourly order volume chart.

### 12.3 Operations Report (`/rpt-ops`)

**API**: `GET /api/v1/admin/analytics/operations`  
**Content**: Order fulfilment rate · Average picking time · Average packing time · Delivery on-time % · SLA breach rate · Exception resolution time.

### 12.4 Employee Report (`/rpt-people`)

**API**: `GET /api/v1/admin/analytics/employees`  
**Content**: Picker performance · Rider performance · Shift fill rate · Attendance · Earning distribution · New hires vs exits.

### 12.5 Customer Report (`/rpt-customer`)

**API**: `GET /api/v1/admin/analytics/customers`  
**Content**: New vs returning customers · Order frequency · Wallet usage · Churn rate · CSAT score · Top complaint categories.

### 12.6 All Reports (`/reports`)

**Content**: Catalogue of all available reports with description, last generated date, format options. Click any report to navigate to its dedicated page.

---

## 13. System Administration

### 13.1 Users Directory

**Route**: `/users`  
**Roles**: All (Super Admin can manage; others view only)  
**API**: `GET /api/v1/admin/users`, `POST /users`, `PATCH /users/:id/status`

#### Workflow

1. **KPI Strip** — Total admin users · Active · Invited · Flagged.
2. **Tabs**: Admin users · Invites · Access review · Deactivated.
3. **View toggle** — Workspace card view or List table view.
4. **User card** — name, role, scope, 2FA status, last login, account status.
5. **Invite user** — "+ Add user" opens form: name, email, role, scope. Sends invitation email. Requires `create` permission.
6. **Deactivate** — removes login access. Record preserved for audit. Requires `delete` permission.
7. **Access review tab** — users flagged for periodic access review (e.g. not logged in for 60+ days).
8. **Recent activity panel** — per-user action history (transfers approved, inventory adjusted, auth events, role changes).

#### User Lifecycle

`Invited` → `Accepted` (user clicks email link) → `Role assigned` → `Scope set` → `Active` → `Reviewed` → `Deactivated`

---

### 13.2 Roles & Permissions

**Route**: `/roles`  
**Roles**: Super Admin  
**API**: `GET /api/v1/admin/roles`, `GET /api/v1/admin/roles/kpis`

#### 8 Roles

| Role | Default Scope | Sensitive Rights |
|------|---------------|-----------------|
| Super Admin | Global | All rights |
| Operations Admin | Global | Approve, Assign |
| Warehouse Manager | Assigned WH | Approve |
| Dark Store Manager | Assigned store | Assign |
| Rider Manager | All hubs | Assign |
| Customer Support | Global | Refund (≤ ₹500) |
| Finance Admin | Global | Refund, Export |
| Catalog Manager | Global | Approve |

#### Workflow

1. **Role selector** — click a role name (left) to view its permission matrix.
2. **View toggle** — Workspace (permission grid) or List (role summary table).
3. **Permission grid** — rows = modules, columns = actions (View · Create · Edit · Delete · Approve · Refund · Assign · Export). Granted permissions shown as filled circles.
4. **Grant count** — bottom of each role card shows total granted permissions vs total possible.
5. **Scope indicator** — shows what scope applies (Global, All hubs, Assigned store, etc.).
6. **2FA requirement** — shown per role.
7. **KPI Strip** — Total roles · Total granted permissions · Roles under review · 2FA-required roles.

> **Note**: Role permission editing is not exposed in the UI to prevent accidental privilege escalation. Changes require direct backend configuration.

---

### 13.3 Settings

**Route**: `/settings`  
**Roles**: All (edit restricted by `edit` permission on `settings`)  
**API**: `GET /api/v1/admin/settings`, `PATCH /settings/:id`

#### Tabs

**Business** · **Operations** · **Notifications** · **Integrations** · **Security**

#### Workflow

1. **Sections board** — grouped configuration rows. Each row shows: setting name, current value, editable or read-only indicator.
2. **Edit a setting** — click the edit icon on an editable setting. Inline dialog opens with current value pre-filled.
3. **Save** — calls `PATCH /settings/:id` with `{value: newValue}`. Toast on success.
4. **Read-only settings** — most settings are view-only in the UI; only the SLA target for DS-02 has a live edit form (by design spec).
5. **KPI Strip** — Total settings · Modified this month · System overrides.

---

### 13.4 Integrations

**Route**: `/integrations`  
**Roles**: Super Admin, Operations Admin  
**API**: `GET/POST /api/v1/admin/integrations`, `PATCH /integrations/:id/toggle`

#### Workflow

1. **Integration cards** — third-party services: payment gateway, SMS provider, map provider, push notification service, ERP, WMS.
2. **Enable / Disable** — toggle switch per integration. Calls `PATCH /integrations/:id/toggle`.
3. **Configure** — click to view/update API keys, webhook URLs, environment (test/production).
4. **Health status** — green = connected, amber = degraded, red = disconnected.
5. **Test connection** — trigger a test ping to verify credentials.

---

## 14. Account Settings

**Route**: `/account`  
**Roles**: All (self-service for logged-in user)  
**API**: `GET /api/v1/admin/account`, `PATCH /account/profile`, `PATCH /account/security`

#### Tabs

**Profile** · **Security** · **Notifications** · **Sessions**

#### Profile Workflow

1. View/edit: Full name, phone, scope label, employee ID, reporting manager, join date.
2. **Save changes** — calls `PATCH /account/profile`.

#### Security Workflow

1. **Change password** — current password + new password + confirm.
2. **Two-factor authentication** — enable/disable TOTP 2FA. QR code shown for setup.
3. **Recovery codes** — download one-time backup codes.

#### Sessions Workflow

1. **Active sessions list** — device, browser, IP, location, last active.
2. **Revoke session** — force-logout a specific device.
3. **Revoke all other sessions** — nuclear option for compromise scenarios.

---

## 15. Role Access Matrix

| Module Group | Super Admin | Ops Admin | WH Manager | DS Manager | Rider Manager | CS | Finance | Catalog |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Orders | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | — |
| Picking / Bags | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| Customers | ✓ | ✓ | — | — | — | ✓ | ✓ | — |
| Support | ✓ | ✓ | — | — | — | ✓ | — | — |
| Returns / Payments | ✓ | ✓ | — | — | — | ✓ | ✓ | — |
| Catalog & Content | ✓ | ✓ | — | — | — | — | — | ✓ |
| Dark Stores | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| Warehouse | ✓ | ✓ | ✓ | — | — | — | — | — |
| Bulk Orders | ✓ | ✓ | — | ✓ | ✓ | — | ✓ | — |
| Delivery | ✓ | ✓ | — | — | ✓ | — | — | — |
| Workforce | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | — |
| Monitoring | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Analytics | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| System (Users/Roles) | ✓ | — | — | — | — | — | — | — |
| Settings | ✓ | ✓ | — | — | — | — | — | — |

---

## 16. API Endpoint Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/admin/auth/login` | Email + password login |
| POST | `/api/v1/admin/auth/otp/verify` | OTP verification |
| POST | `/api/v1/admin/auth/logout` | Session logout |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/dashboard?range=` | Full dashboard data |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/orders` | List all orders |
| POST | `/api/v1/admin/orders` | Place a new order |
| PATCH | `/api/v1/admin/orders/:id/stage` | Advance order stage |
| PATCH | `/api/v1/admin/orders/:id/cancel` | Cancel order |
| PATCH | `/api/v1/admin/orders/:id/reassign-store` | Reassign to store |
| PATCH | `/api/v1/admin/orders/:id/reassign-rider` | Reassign rider |
| POST | `/api/v1/admin/orders/:id/refund` | Initiate refund |
| GET | `/api/v1/admin/orders/:id/log` | Order event log |

### Picking & Bags
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/picking/orders?date=` | Picking queue |
| PATCH | `/api/v1/admin/picking/orders/:id/reassign` | Reassign picker |
| GET | `/api/v1/admin/bags?date=` | Bag list |
| PATCH | `/api/v1/admin/bags/:id/rack` | Mark bag racked |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/customers` | Customer list |
| POST | `/api/v1/admin/customers` | Create customer |
| PATCH | `/api/v1/admin/customers/:id/wallet` | Credit wallet |
| PATCH | `/api/v1/admin/customers/:id/status` | Change status |

### Support
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/support/tickets?limit=100` | Ticket list |
| POST | `/api/v1/admin/support/tickets/:id/notes` | Reply to ticket |
| PATCH | `/api/v1/admin/support/tickets/:id` | Update ticket status |
| POST | `/api/v1/admin/support/tickets/:id/assign` | Assign agent |
| GET | `/api/v1/admin/support/faqs` | FAQ list |
| POST | `/api/v1/admin/support/faqs` | Create FAQ |
| PATCH | `/api/v1/admin/support/faqs/:id` | Update FAQ |
| DELETE | `/api/v1/admin/support/faqs/:id` | Delete FAQ |

### Returns & Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/returns/refunds` | Refund list |
| GET | `/api/v1/admin/returns/refunds/summary` | Refund KPIs |
| PATCH | `/api/v1/admin/returns/refunds/:id/approve` | Approve refund |
| PATCH | `/api/v1/admin/returns/refunds/:id/reject` | Reject refund |
| PATCH | `/api/v1/admin/returns/refunds/:id/process` | Process refund |
| GET | `/api/v1/admin/finance/payments` | Payment list |
| GET | `/api/v1/admin/finance/payments/summary` | Payment KPIs |

### Warehouse & Receiving
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/grns` | GRN list |
| POST | `/api/v1/admin/grns` | Create GRN |
| PATCH | `/api/v1/admin/grns/:id/start` | Start receiving |
| PATCH | `/api/v1/admin/grns/:id/verify-qty` | Verify quantities |
| PATCH | `/api/v1/admin/grns/:id/qc` | Send to QC |
| PATCH | `/api/v1/admin/grns/:id/accept` | Accept GRN |
| PATCH | `/api/v1/admin/grns/:id/reject` | Reject GRN |
| POST | `/api/v1/admin/grns/:id/debit-note` | Raise debit note |
| POST | `/api/v1/admin/grns/:id/generate` | Generate GRN PDF |
| GET | `/api/v1/admin/transfers` | Transfer list |
| POST | `/api/v1/admin/transfers` | Create transfer |
| PATCH | `/api/v1/admin/transfers/:id/status` | Advance transfer |

### Workforce Approvals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/rider-applications` | Rider application list |
| PATCH | `/api/v1/admin/rider-applications/:id/status` | Update rider status |
| PATCH | `/api/v1/admin/rider-applications/:id` | Assign reviewer |
| GET | `/api/v1/admin/rider-applications/:id/documents` | Get documents |
| PATCH | `/api/v1/admin/rider-applications/:id/documents/:docId/review` | Review document |
| PATCH | `/api/v1/admin/rider-applications/:id/face-verification/override` | Override face verify |
| POST | `/api/v1/admin/rider-applications/:id/request-info` | Request information |
| GET | `/api/v1/admin/picker/approvals` | Picker application list |
| PUT | `/api/v1/admin/picker/pickers/:id/approve` | Approve picker |
| PUT | `/api/v1/admin/picker/pickers/:id/reject` | Reject picker |

### Delivery & Riders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/riders` | Rider directory |
| PATCH | `/api/v1/admin/riders/:id/status` | Change rider status |
| GET | `/api/v1/admin/riders/:id` | Rider detail |
| GET | `/api/v1/admin/zones` | Zone list |
| POST | `/api/v1/admin/zones` | Create zone |
| PATCH | `/api/v1/admin/zones/:id` | Update zone |
| DELETE | `/api/v1/admin/zones/:id` | Delete zone |
| GET | `/api/v1/admin/cities` | City list |

### Master Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/vehicle-types` | Vehicle type list |
| POST | `/api/v1/admin/vehicle-types` | Create vehicle type |
| PATCH | `/api/v1/admin/vehicle-types/:id` | Update vehicle type |
| DELETE | `/api/v1/admin/vehicle-types/:id` | Delete vehicle type |

### Workforce Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/shifts` | Shift template list |
| POST | `/api/v1/admin/shifts` | Create shift template |
| PATCH | `/api/v1/admin/shifts/:id` | Update shift |
| PATCH | `/api/v1/admin/shifts/:id/activate` | Activate shift |
| POST | `/api/v1/admin/shifts/:id/duplicate` | Duplicate shift |
| DELETE | `/api/v1/admin/shifts/:id` | Delete shift |
| GET | `/api/v1/admin/roster` | Roster entries |
| POST | `/api/v1/admin/roster/:shiftId/assign` | Assign to shift |
| DELETE | `/api/v1/admin/roster/:shiftId/remove/:workerId` | Remove from shift |
| POST | `/api/v1/admin/roster/fill-gap` | Auto-fill open slot |
| GET | `/api/v1/admin/earning-rules` | Earning rules list |
| POST | `/api/v1/admin/earning-rules` | Create rule |
| PATCH | `/api/v1/admin/earning-rules/:id` | Update rule |
| DELETE | `/api/v1/admin/earning-rules/:id` | Delete rule |

### Monitoring
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/exceptions` | Exception list |
| PATCH | `/api/v1/admin/exceptions/:id/assign` | Assign exception |
| GET | `/api/v1/admin/audit-logs?tab=` | Audit log entries |
| GET | `/api/v1/admin/notifications` | Notification list |
| PATCH | `/api/v1/admin/notifications/:id/read` | Mark read |
| PATCH | `/api/v1/admin/notifications/read-all` | Mark all read |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/analytics/realtime?range=` | Realtime metrics |
| GET | `/api/v1/admin/analytics/financial-summary?range=` | Financial summary |
| GET | `/api/v1/admin/analytics/revenue-breakdown?range=` | Revenue breakdown |
| GET | `/api/v1/admin/analytics/sales?range=` | Sales report |
| GET | `/api/v1/admin/analytics/operations?range=` | Ops report |
| GET | `/api/v1/admin/analytics/employees?range=` | Employee report |
| GET | `/api/v1/admin/analytics/customers?range=` | Customer report |
| GET | `/api/v1/admin/analytics/export?format=csv&range=&report=` | Export CSV |

### System
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/users` | Admin user list |
| POST | `/api/v1/admin/users` | Invite/create user |
| PATCH | `/api/v1/admin/users/:id/status` | Activate/deactivate |
| GET | `/api/v1/admin/roles` | Roles list |
| GET | `/api/v1/admin/roles/kpis` | Roles KPIs |
| GET | `/api/v1/admin/settings` | Settings list |
| PATCH | `/api/v1/admin/settings/:id` | Update a setting |
| GET | `/api/v1/admin/integrations` | Integrations list |
| PATCH | `/api/v1/admin/integrations/:id/toggle` | Toggle integration |

---

*Generated from source: `selorg-admin-dashboard` · `src/modules/` · `src/services/` · `src/constants/nav.ts`*  
*Date: 2026-09-20*
