# Selorg Admin Dashboard — QA Test Document

| Item | Value |
|---|---|
| App | `selorg-admin-dashboard` (React admin, `npm run dev`) |
| Prepared | 06 Oct 2026 |
| Source | Generated from code: `src/app/router/router.tsx`, `src/constants/nav.ts`, every page in `src/modules/**/pages` and its components/hooks/services |
| Modules (sidebar groups) | 15 (+1 hidden "Detail & hidden pages") |
| Screens | 97 (89 sidebar submodules + 8 detail / hidden pages) |
| KPI cards | 415 |
| Tables | 105 |
| Actions | 809 |

## How things are counted

- **Cards** = KPI / stat / summary tiles only. Record cards (a product card, a store card) are not counted. Panels (charts, maps, detail panes) are listed separately.
- **Tables** = real data grids, including tables inside dialogs.
- **Actions** = every clickable control that does something: header buttons, row/card actions, bulk actions, detail-page actions, dialog Submit/Cancel. Tabs, filter chips, view toggles, pagination and the dialog ✕ are listed but **not** counted (unless noted).
- `gated (x)` = only visible/enabled when the role has permission `x` on that module (`can(moduleId, x)`).
- 🐞 = likely defect found while reading the code. Full list in [section 6](#6-pre-logged-defects-found-during-code-review).

## Test roles to prepare

| Role | Use it to test |
|---|---|
| Super Admin | Everything visible; Roles page shows "cannot be restricted" |
| Admin (custom role, view only) | All action buttons hidden; pages still load |
| Dark Store Manager (scoped to one store) | Sees "My store" + "Dark Stores", not "Warehouse Management" |
| Warehouse Manager (scoped) | Sees "Warehouse Management", not "Dark Stores" |
| Stall Manager | Sees "My Stall" group only |
| Finance | Payments, Returns (refund/approve/reject) |

---

## 1. Module summary

| # | Module (sidebar group) | Submodules | Cards | Tables | Actions |
|---|---|---|---|---|---|
| 1 | Command Centre | 1 | 10 | 1 | 24 |
| 2 | My store (store-scoped, reuses Picker/Rider Directory) | 2 | — | — | — |
| 3 | Order Management | 3 | 6 | 2 | 30 |
| 4 | Customers | 4 | 22 | 4 | 55 |
| 5 | Catalog & Content | 6 | 26 | 6 | 95 |
| 6 | Dark Stores | 10 | 31 | 14 | 76 |
| 7 | Warehouse Management | 13 | 43 | 13 | 61 |
| 8 | Container Stalls | 10 | 60 | 10 | 81 |
| 9 | Stall Managers | 2 | 4 | 4 | 8 |
| 10 | My Stall | 2 | 8 | 2 | 4 |
| 11 | Delivery | 14 | 82 | 18 | 112 |
| 12 | Workforce | 11 | 50 | 0 | 97 |
| 13 | Monitoring | 5 | 10 | 2 | 21 |
| 14 | Analytics | 6 | 22 | 11 | 60 |
| 15 | System | 2 | 10 | 2 | 26 |
| — | Detail & hidden pages | 8 | 31 | 16 | 59 |
| | **Total** | **97** | **415** | **105** | **809** |

Commented out of the app (not tested): Content Pipeline (`cms`), Content Calendar (`cms-cal`), Putaway, Settings, Integrations, Consignment Tracking (`bulk-track`).

---

## 2. Full submodule list

| # | Module | Submodule | Route | Cards | Tables | Actions | Result |
|---|---|---|---|---|---|---|---|
| 1 | Command Centre | Operations Dashboard | `/dashboard` | 10 | 1 | 24 | ☐ |
| 2 | My store | Pickers | `/picker-dir` | (same page as #71) | | | ☐ |
| 3 | My store | Riders | `/rider-dir` | (same page as #70) | | | ☐ |
| 4 | Order Management | Orders | `/orders` | 0 | 2 | 20 | ☐ |
| 5 | Order Management | Picking | `/picking` | 3 | 0 | 6 | ☐ |
| 6 | Order Management | Packed & Racked | `/bags` | 3 | 0 | 4 | ☐ |
| 7 | Customers | Customers | `/customers` | 4 | 2 | 9 | ☐ |
| 8 | Customers | Support | `/support` | 6 | 1 | 30 | ☐ |
| 9 | Customers | Returns & Refunds | `/returns` | 6 | 0 | 10 | ☐ |
| 10 | Customers | Payments & Finance | `/payments` | 6 | 1 | 6 | ☐ |
| 11 | Catalog & Content | Products | `/catalog` | 4 | 1 | 26 | ☐ |
| 12 | Catalog & Content | Categories | `/categories` | 5 | 1 | 13 | ☐ |
| 13 | Catalog & Content | Promotions | `/promotions` | 6 | 2 | 10 | ☐ |
| 14 | Catalog & Content | Home Page Builder | `/cms-home` | 6 | 1 | 30 | ☐ |
| 15 | Catalog & Content | Media Library | `/cms-media` | 5 | 0 | 8 | ☐ |
| 16 | Catalog & Content | Master Sheet | `/mastersheet` | 0 | 1 | 8 | ☐ |
| 17 | Dark Stores | Dark Store Network | `/ds-overview` | 0 | 0 | 6 | ☐ |
| 18 | Dark Stores | Store Orders | `/ds-orders` | 6 | 1 | 11 | ☐ |
| 19 | Dark Stores | Store Directory | `/stores` | 4 | 0 | 1 | ☐ |
| 20 | Dark Stores | Store Users | `/ds-users` | 0 | 1 | 5 | ☐ |
| 21 | Dark Stores | Store Products | `/ds-products` | 4 | 1 | 9 | ☐ |
| 22 | Dark Stores | Store Inventory | `/store-inv` | 5 | 1 | 0 | ☐ |
| 23 | Dark Stores | Goods Requests | `/ds-request` | 0 | 3 | 18 | ☐ |
| 24 | Dark Stores | Staging Racks | `/racks` | 6 | 3 | 13 | ☐ |
| 25 | Dark Stores | Inbound to Store | `/ds-receive` | 0 | 3 | 6 | ☐ |
| 26 | Dark Stores | Store Stock Audit | `/ds-audit` | 6 | 1 | 7 | ☐ |
| 27 | Warehouse | Warehouses | `/wh-create` | 0 | 0 | 5 | ☐ |
| 28 | Warehouse | Warehouse Products | `/wh-products` | 4 | 1 | 8 | ☐ |
| 29 | Warehouse | Central Warehouse | `/wh` | 6 | 0 | 0 | ☐ |
| 30 | Warehouse | Warehouse Inventory | `/wh-inv` | 0 | 1 | 0 | ☐ |
| 31 | Warehouse | Receiving | `/inbound` | 6 | 1 | 7 | ☐ |
| 32 | Warehouse | Expected Stock | `/inbound-asn` | 6 | 1 | 3 | ☐ |
| 33 | Warehouse | Goods Requests | `/wh-approvals` | 0 | 3 | 15 | ☐ |
| 34 | Warehouse | Store Transfers | `/transfers` | 0 | 1 | 2 | ☐ |
| 35 | Warehouse | Warehouse Transfers | `/wh-transfer` | 6 | 1 | 3 | ☐ |
| 36 | Warehouse | Transfer Approvals | `/wh-transfer-approve` | 6 | 1 | 3 | ☐ |
| 37 | Warehouse | Warehouse Audit | `/wh-audit` | 6 | 1 | 3 | ☐ |
| 38 | Warehouse | Warehouse Users | `/wh-users` | 0 | 1 | 5 | ☐ |
| 39 | Warehouse | Vendors | `/vendors` | 3 | 1 | 7 | ☐ |
| 40 | Container Stalls | Network Overview | `/stall-overview` | 6 | 1 | 1 | ☐ |
| 41 | Container Stalls | Areas & Mapping | `/stall-areas` | 6 | 1 | 9 | ☐ |
| 42 | Container Stalls | Stall Directory | `/stalls` | 6 | 1 | 12 | ☐ |
| 43 | Container Stalls | Stall Employees | `/stall-staff` | 6 | 1 | 11 | ☐ |
| 44 | Container Stalls | Customer Conversions | `/stall-conv` | 6 | 1 | 6 | ☐ |
| 45 | Container Stalls | Stall Orders | `/stall-orders` | 6 | 1 | 5 | ☐ |
| 46 | Container Stalls | Advertisements | `/stall-ads` | 6 | 1 | 10 | ☐ |
| 47 | Container Stalls | Product Samples | `/stall-samples` | 6 | 1 | 9 | ☐ |
| 48 | Container Stalls | Incentive Rules | `/stall-incentives` | 6 | 1 | 10 | ☐ |
| 49 | Container Stalls | Employee Earnings | `/stall-earnings` | 6 | 1 | 8 | ☐ |
| 50 | Stall Managers | Stall Managers | `/stall-managers` | 0 | 2 | 7 | ☐ |
| 51 | Stall Managers | Stall Records | `/stall-records` | 4 | 2 | 1 | ☐ |
| 52 | My Stall | My Dashboard | `/stall-home` | 8 | 1 | 1 | ☐ |
| 53 | My Stall | My Records | `/stall-my-records` | 0 | 1 | 3 | ☐ |
| 54 | Delivery | Riders & Live | `/riders` | 6 | 4 | 6 | ☐ |
| 55 | Delivery | Live Deliveries | `/deliveries` | 6 | 1 | 1 | ☐ |
| 56 | Delivery | Bulk Delivery Board | `/bd-overview` | 6 | 1 | 1 | ☐ |
| 57 | Delivery | Bulk Order Queue | `/bd-queue` | 6 | 1 | 8 | ☐ |
| 58 | Delivery | Bulk Orders | `/bulk-orders` | 7 | 2 | 10 | ☐ |
| 59 | Delivery | Delivery Batches | `/bd-batches` | 6 | 1 | 13 | ☐ |
| 60 | Delivery | Load Planning | `/bulk-dispatch` | 6 | 1 | 8 | ☐ |
| 61 | Delivery | Run Sheet & Stops | `/bd-stops` | 6 | 1 | 10 | ☐ |
| 62 | Delivery | Route Planning | `/bd-route` | 6 | 1 | 11 | ☐ |
| 63 | Delivery | Live Vehicle Tracking | `/bd-track` | 6 | 1 | 9 | ☐ |
| 64 | Delivery | Vehicle Operators | `/bd-ops` | 6 | 1 | 9 | ☐ |
| 65 | Delivery | Delivery Exceptions | `/bd-exceptions` | 6 | 1 | 11 | ☐ |
| 66 | Delivery | Delivery Fleet | `/vehicles` | 6 | 1 | 12 | ☐ |
| 67 | Delivery | Zones & Maps | `/zones` | 3 | 1 | 3 | ☐ |
| 68 | Workforce | Rider Approvals | `/rider-approvals` | 5 | 0 | 19 | ☐ |
| 69 | Workforce | Picker Approvals | `/picker-approvals` | 5 | 0 | 17 | ☐ |
| 70 | Workforce | Rider Directory | `/rider-dir` | 4 | 0 | 2 | ☐ |
| 71 | Workforce | Picker Directory | `/picker-dir` | 4 | 0 | 2 | ☐ |
| 72 | Workforce | Rider Earnings | `/rider-earn` | 3 | 0 | 1 | ☐ |
| 73 | Workforce | Picker Earnings | `/picker-earn` | 6 | 0 | 2 | ☐ |
| 74 | Workforce | Earning Rules | `/earn-rules` | 6 | 0 | 10 | ☐ |
| 75 | Workforce | Shift Templates | `/shifts` | 3 | 0 | 14 | ☐ |
| 76 | Workforce | Roster & Assignment | `/roster` | 6 | 0 | 10 | ☐ |
| 77 | Workforce | Rider Support | `/rider-support` | 4 | 0 | 10 | ☐ |
| 78 | Workforce | Picker Support | `/picker-support` | 4 | 0 | 10 | ☐ |
| 79 | Monitoring | Exception Centre | `/exceptions` | 2 | 1 | 15 | ☐ |
| 80 | Monitoring | Scanner Operations | `/scanner` | 2 | 0 | 0 | ☐ |
| 81 | Monitoring | Product Barcodes | `/barcodes` | 0 | 0 | 4 | ☐ |
| 82 | Monitoring | Alerts | `/notifications` | 4 | 1 | 2 | ☐ |
| 83 | Monitoring | Audit Logs | `/audit` | 2 | 0 | 0 | ☐ |
| 84 | Analytics | Overall Report | `/rpt-overall` | 5 | 2 | 4 | ☐ |
| 85 | Analytics | Sales Report | `/rpt-sales` | 4 | 3 | 4 | ☐ |
| 86 | Analytics | Operations Report | `/rpt-ops` | 4 | 2 | 4 | ☐ |
| 87 | Analytics | Employee Report | `/rpt-people` | 4 | 2 | 4 | ☐ |
| 88 | Analytics | Customer Report | `/rpt-customer` | 5 | 2 | 4 | ☐ |
| 89 | Analytics | All Reports | `/reports` | 0 | 0 | 40 | ☐ |
| 90 | System | Users | `/users` | 5 | 1 | 19 | ☐ |
| 91 | System | Roles & Permissions | `/roles` | 5 | 1 | 7 | ☐ |
| 92 | Hidden | Customer Detail | `/customers/:customerId` | 6 | 3 | 17 | ☐ |
| 93 | Hidden | Rider Detail | `/rider-dir/:riderId` | 11 | 11 | 15 | ☐ |
| 94 | Hidden | Picker Detail | `/picker-dir/:pickerId` | 9 | 2 | 6 | ☐ |
| 95 | Hidden | Weekly Payout Runs | `/payouts` | 3 | 0 | 2 | ☐ |
| 96 | Hidden | Barcode Scan Activity | `/scan-history` | 2 | 0 | 0 | ☐ |
| 97 | Hidden | Account Settings | `/account` | 0 | 0 | 14 | ☐ |
| 98 | Hidden | Login | `/login` | 0 | 0 | 2 | ☐ |
| 99 | Hidden | OTP | `/otp` | 0 | 0 | 3 | ☐ |

Also: Ops-engine record detail pages `/<route>/:recordId` for all 20 Delivery/Container Stall ops routes (see [5.11](#511-common-ops-engine-behaviour-20-delivery--container-stall-pages)).

---

## 3. Global checks (run once)

### 3.1 Layout — Topbar (5 actions) and Sidebar
- [ ] Hamburger opens mobile nav; tapping dark overlay closes it
- [ ] Breadcrumb reads "Group / Page" on every page (not clickable)
- [ ] Topbar search "Search order, SKU, rider…" — 🐞 not wired, typing does nothing
- [ ] Theme toggle switches light/dark and persists after reload
- [ ] Bell → `/notifications`; hidden without `notifications:view`; 🐞 badge never shows a count
- [ ] Account menu → "Account settings" opens `/account`
- [ ] Account menu → "Sign out" → dialog "Sign out?" → Cancel keeps session; Sign out → `/login`
- [ ] Sidebar collapse/expand button; group header collapses/expands group; active link highlighted
- [ ] Sidebar items filtered by role permission and location scope (see test roles)

### 3.2 Permissions and routing
- [ ] Direct URL to a module the role can't view → "You don't have access to this module"
- [ ] Unknown URL → "Page not found"
- [ ] `/` redirects to the first module the role can access
- [ ] View-only role: every create/edit/delete/approve button is hidden on every page

### 3.3 Common states (check on every page)
- [ ] Loading skeleton shows while data loads
- [ ] API error shows error state with **Retry / Try again** (exceptions noted per page)
- [ ] Empty data shows the empty-state message
- [ ] Success and error toasts appear for each action

### 3.4 Authentication
- [ ] Login: "Work email is required", "Enter a valid email address", "Password is required"
- [ ] Wrong credentials → red banner with server message
- [ ] Correct login → lands on first permitted module
- [ ] "Forgot password?" — 🐞 links to `#forgot`, does nothing
- [ ] `/otp` — 🐞 unreachable, always redirects to `/login`

---

## 4. Shared components (behaviour reused by many pages)

### 4.1 Shared Workspace page (used by `/inbound-asn`, `/wh-transfer`, `/wh-transfer-approve`, `/wh-audit`, `/ds-audit`)
Config is loaded from `GET /api/v1/admin/platform-config/workspace.<id>`.
- [ ] If config is missing (404) → "No data configured for this module yet" 🐞 (currently the case per endpoint report)
- [ ] Hint card + 6 KPI cards + tab chips + search box + sortable table (10 rows/page, Previous/Next)
- [ ] **+ New record** → dialog with one text field per column → **Create record** → toast "record created"
- [ ] 🐞 Created row is local only and disappears on reload; it shows on every tab
- [ ] **Export** (gated export) → 🐞 error toast "Export is not connected for this module."
- [ ] 🐞 Hint says "click a row to open its flow" but row click does nothing

---

## 5. Detailed test cases by module

### 5.1 Command Centre

#### Operations Dashboard — `/dashboard` (Cards 10 | Tables 1 | Actions 24)
**Hero KPI cards (4):** Total orders, Revenue, Avg order value, Active customers
**Ops KPI strip (6):** Total orders, Revenue, Avg order value, Fulfilment rate (red < 90%), Cancellation rate (red > 5%), Orders growth
**Panels (8):** Live ops (Exception Centre / Scanner operations / Alerts), Order flow by hour chart, Live alerts, Dark store operations table, Supply chain (4 cells), Delivery (top 3 payment methods)
**Table:** Store, Orders, Pick, Pack, SLA, Status (Open / Watch / At risk / Offline)
- [ ] Range chips 7 days / 30 days (default) / 90 days update all numbers and chart subtitle
- [ ] Card title links: Exception Centre → `/exceptions`, Scanner operations → `/scanner`, Alerts → `/notifications`
- [ ] 12 flow tabs (4 per live-ops card) switch content
- [ ] Row links inside live-ops cards navigate correctly
- [ ] Live alerts row → alert's link
- [ ] Store row → `/stores`
- [ ] "Live map →" → `/riders`
- [ ] Loading shows 4 card skeletons; error "Couldn't load the operations dashboard." + Retry
- [ ] Auto-refresh 60 s; alerts 20 s (live) / 8 s (fallback); alerts API failure → "Alerts unavailable"
- [ ] Empty: "No hourly data yet", "No active alerts", "No store data available"
- [ ] 🐞 "Delivery" panel actually shows payment methods

### 5.2 Order Management

#### Orders — `/orders`, `/orders/:orderId` (Cards 0 | Tables 2 | Actions 20)
**Panels (6):** Order queue, 11-stage stepper, Fulfilment chain (5 nodes), Items & scan verification, Activity, Actions panel
**Filters:** Status chips All / Picking / Packing / Ready / Out for delivery / Delivered / Exception; date (≤ today); search "Order, customer, store, rider"
**Tables:** Items (Product, SKU, Qty, Picked, Missing, Price); Scan events
- [ ] **Place order** (gated create) → modal: Customer ID*, item rows (Product ID, Qty), Add item, trash row, Payment method, Coupon, Delivery notes → **Place order** → toast "Order placed — <id>" and opens order
- [ ] Place order validation: "Customer ID is required", "At least one product ID is required"
- [ ] **Export** (gated export) → 🐞 toast only, no file downloaded
- [ ] Click queue row → URL `/orders/:id`
- [ ] **Mark <next stage>** (gated edit); disabled "Order complete" at last stage
- [ ] **Full record** → info toast only
- [ ] Chain links: Products scanned → `/scan-history`, Picker → `/picker-dir`, Rack → `/racks`
- [ ] **Reassign picker** (assign): New picker*, Reason*, Note
- [ ] **Reassign rider** (assign): New rider*, Reason*, Note
- [ ] **Contact customer**: Channel*, Template*, Message — 🐞 always fails
- [ ] **Initiate refund** (refund): Refund type*, Amount*, Refund to*, Reason*, Note — 🐞 always fails
- [ ] **Add internal note** (edit): Visible to*, Note*
- [ ] **Cancel order** (edit + cancel): Reason*, Refund*, Notify customer*, Note*
- [ ] Success toast "<action> applied to <id>"; required-field validation in each dialog
- [ ] 🐞 `/orders/<unknown>` silently opens the first order; rack "DS01-R05" hard-coded
- [ ] Auto-refresh 15 s; empty "No orders match this filter"

#### Picking — `/picking` (Cards 3 | Tables 0 | Actions 6)
**Cards:** Pending picking, Pending packing, Ready
**Filters:** Date (default today), Store, Picker, Status dropdowns, Clear
**Tabs:** Picking queue, Packing, Picker performance, Exceptions
- [ ] 4 tabs switch content; Clear resets filters
- [ ] **Reassign picker** (gated assign) on queue cards → toast "<id> reassigned to <picker>"
- [ ] 🐞 "Ready" card always 0 and Exceptions tab always empty
- [ ] 🐞 Reassign shows success even if API fails; with one picker, reassigns to same picker
- [ ] Empty: "Picking queue is clear", "Nothing in packing right now", "No picker activity", "No exceptions"

#### Packed & Racked — `/bags` (Cards 3 | Tables 0 | Actions 4)
**Cards:** Awaiting, Occupied, Exceptions (red > 0)
**Filters:** Dark store dropdown, Date, Clear. **Tabs:** Rack awaiting, Racked, Exceptions
- [ ] Tabs and Clear work; store filter applies to racks and bags; date filter only affects exceptions
- [ ] Barcode format `RACK-<STORE>-<ID>`
- [ ] Empty: "No awaiting racks", "No occupied racks", "No exceptions"; error "Couldn't load packed orders."

### 5.3 Customers

#### Customers — `/customers` (Cards 4 | Tables 2 | Actions 9)
**Cards:** Total customers, Active, Wallet float, Open tickets
**Tabs:** Customers, Wallets, Activity, Refund history. Search (Customers tab)
**Tables:** Wallets (Customer, Phone, Orders, Total spend, Last order, Wallet, Tickets, Status); Refund history (Customer, Order, Amount, Status, Requested)
- [ ] **New customer** (gated create) → Full name*, Email, Phone (max 10) → **Register** → toast "<name> registered" → opens detail
- [ ] Validation: "Name is required", "Email or phone number is required"
- [ ] Customer card click / Wallets row click → `/customers/:id`
- [ ] Search filters by name, phone, email, ID
- [ ] Activity tab shows only "Open a customer from the Customers tab…"
- [ ] 🐞 "Open tickets" counts customers with tickets, not tickets

#### Customer Detail — `/customers/:customerId` (Cards 6 | Tables 3 | Actions 17)
**Cards:** Orders, Total spend, Wallet balance, Last order, Open tickets, Cancelled orders (+4 in All-orders view: Orders, Delivered spend, Active, Cancelled)
**Sections:** Recent orders, Addresses, Support tickets, Refunds
- [ ] **Back to customers**, **View all orders**, **View all** (> 8 orders), **Open support** → `/support`
- [ ] **Adjust wallet** (edit) → Amount, Reason → **Credit wallet**; validation "Enter a valid credit amount", "Add a reason for the credit"
- [ ] **Raise ticket** (edit) → Subject*, Related order, Description → **Create ticket**
- [ ] **Block / Unblock customer** (edit) → status badge changes
- [ ] Recent order row → `/orders/<orderNumber>`
- [ ] All-orders view: status chips All/Active/Delivered/Cancelled; expand row shows items + bill
- [ ] Invalid ID → "Customer not found." + Back
- [ ] 🐞 Wallet reason is not sent to the backend

#### Support — `/support` (Cards 6 | Tables 1 | Actions 30)
**Cards:** Tickets, Open, In progress, Escalated, Resolved, FAQs
**Tabs:** Live chat, Open tickets (default), Escalations, Resolved, All, FAQs. Search (hidden on FAQs)
- [ ] **+ New ticket** (create): Subject*, Order number, Customer name, Phone, Email, Category, Priority, Channel, Description
- [ ] Reply box (edit): **Reply** / **Add note**, Internal note checkbox; Enter sends in Live chat
- [ ] **Assign to me** (edit + assign), **Escalate** (Escalate to, Reason), **Waiting on customer**
- [ ] **Issue refund** (refund): Amount, Refund to, Reason → "Refund request created — approve it in Returns & Refunds"; disabled with tooltip when blocked
- [ ] **Reopen**, **Resolve ticket**, **Close ticket**
- [ ] FAQs: **Add FAQ**, Edit, Delete (Question*, Answer*, Category, Display order, Active)
- [ ] Validation toasts: "Question and answer are required", "Subject is required", "Enter an order number or customer details", "Enter an amount between ₹1 and ₹X"
- [ ] Polling: list 8 s (Live chat) / 30 s; open ticket 4 s / 15 s

#### Returns & Refunds — `/returns` (Cards 6 | Tables 0 | Actions 10)
**Cards:** Total refunds, Pending, Approved, Completed, Rejected, Pending value
**Tabs:** All, Pending, Approved, Completed, Rejected
- [ ] Select refund → detail (bank fields for bank transfers)
- [ ] Pending wallet/bank: **Credit Selorg wallet** / **Refund via Worldline** (refund), **Reject** (reject)
- [ ] Pending other: **Approve refund** (approve), **Reject**
- [ ] Approved: **Mark completed** / **Mark bank transfer sent** (refund)
- [ ] Toasts: "Refund approved", "Refund rejected", "Refund marked sent", "Selorg Wallet credited", "Worldline is refunding the customer's bank"
- [ ] 🐞 API failure shows empty list ("No all refunds") instead of error; KPIs don't refresh after approve/reject; no confirm dialogs

#### Payments & Finance — `/payments` (Cards 6 | Tables 1 | Actions 6)
**Cards:** Received today, Pending settlements, Pending COD, Failed rate, Failed count, Successful
**Tabs:** All, Success, Pending, Failed. Search (350 ms debounce)
**Table:** Customer, Order, Rider, Amount, Method, Gateway Ref, Date, Payment
- [ ] Tabs and search reset to page 1; **Previous / Next** (> 50 rows) disabled at ends
- [ ] Auto-refresh 30 s; empty "No payments match this filter"; error "Couldn't load payments."

### 5.4 Catalog & Content

#### Products — `/catalog` (Cards 4 | Tables 1 | Actions 26)
**Cards:** Products, Active on this page, Draft on this page, Inactive on this page
**Filters:** Search (400 ms), Warehouse dropdown
- [ ] **Print barcodes** (all filtered products); **Bulk upload** (edit); **New product** (edit)
- [ ] Card: **Details**, **Publish/Unpublish**, **Edit**, **Delete** (confirm "Delete {name}?")
- [ ] Details dialog: **Edit**, **Print barcode** (disabled without barcode)
- [ ] Product form (10 sections, image upload ≤ 5 × 5 MB, warehouse stock rows) → **Create product** / **Save changes**
- [ ] Bulk upload: **Download sample sheet**, drop zone, **Upload**, result panel (created / updated / skipped / errors)
- [ ] Toasts: "{SKU} created", "{SKU} updated", "{SKU} published", "{name} deleted"
- [ ] 🐞 MRP, Sale Price, HSN marked * but not enforced; blank SKU/Name shows no message
- [ ] 🐞 Wrong file type uses browser `alert()`; warehouse stock save errors ignored

#### Categories — `/categories` (Cards 5 | Tables 1 | Actions 13)
**Cards:** Top-level, Subcategories, Products mapped, Empty branches, Disabled
- [ ] **New**, expand/collapse, select category/subcategory, Workspace/List toggle
- [ ] **Add subcategory**, **Edit category**, **Disable category**, **Delete category** (blocked when it has products/subcategories)
- [ ] **Reorder**, **Move products** → info toast only (placeholders)
- [ ] Form: Name*, Description, Image URL, Parent, Sort order
- [ ] 🐞 Editing clears description and re-enables a disabled category

#### Promotions — `/promotions` (Cards 6 | Tables 2 | Actions 10)
**Cards:** Active coupons, Scheduled, Expired, Total coupons, Total redemptions, Live promotions
**Tabs:** Coupons, Promotions, Banners, Analytics
- [ ] **New campaign** → New coupon: Code*, Name, Discount type, Value*, Min order, Valid from/to → **Create coupon**
- [ ] Coupon card: **Pause / Activate**, **Delete** (confirm); Promotion card: **Pause / Activate**
- [ ] 🐞 Free delivery coupon can't be created (hidden field still required); no Valid to ≥ Valid from check

#### Home Page Builder — `/cms-home` (Cards 6 | Tables 1 | Actions 30)
**Cards:** Home sections, Enabled, Disabled, Pending approval, Live on both homes, With images
**Tabs:** Customer app home, Web app home
- [ ] 11 palette buttons: Hero banner, Strip banner, Scroll banner, Category carousel, Product carousel, Collection, Promotional card, Content block, Announcement, Image, Text
- [ ] Section editor → **Publish to both homes**; validation "Upload a banner image.", "Pick a collection."
- [ ] **Edit banner / Edit section**, **Move up/down**, **Enable/Disable**, **Preview on device**, **Publish now**, **Remove section** (confirm), banner **Remove** (confirm)
- [ ] 🐞 Remove section has no confirmation; "Pending approval" sections appear live in preview

#### Media Library — `/cms-media` (Cards 5 | Tables 0 | Actions 8)
**Cards:** Assets, In use, Unused, Archived, Awaiting approval
**Tabs:** All assets, Banners, Product & recipe, App help, Unused, Archived
- [ ] Card: **Edit** (Name → Save), **Replace** (file picker), **Delete** (confirm)
- [ ] 🐞 No "upload new asset" button; Replace has no confirmation

#### Master Sheet — `/mastersheet` (Cards 0 | Tables 1 | Actions 8)
- [ ] **Download master sheet template (.xlsx)**
- [ ] Drop zone → **Upload & sync all sheets** (gated import) → progress for 6 sheets
- [ ] **Clear**, **Dismiss results**, skipped/errors chips, history row expand
- [ ] Non-import role: "Your role can download the template but not upload master sheets."
- [ ] 🐞 30 MB limit not enforced

### 5.5 Dark Stores

#### Dark Store Network — `/ds-overview` (Cards 0 | Tables 0 | Actions 6)
- [ ] **Add Dark Store** → Name*, Code* (auto DS-NN), Linked Warehouse*, Status, Radius*, Address, City*, State*, Pincode, Phone, Lat*, Lng*, Open*, Close*, Avg pick time → **Create Dark Store**
- [ ] **Edit** (pencil), **Delete** (browser confirm)
- [ ] 🐞 No toasts; delete failures silent

#### Store Orders — `/ds-orders` (Cards 6 | Tables 1 | Actions 11)
**Cards:** Total orders today, Pending/received, Picking/packing, Racked/awaiting rider, Handed off/done, Completed
**Tabs (9):** All, Pending, Received, Picking, Bag scanned, Photo verified, Racked, Handed off, Completed
- [ ] Store dropdown auto-selects first store; row → order detail modal (7 sections)
- [ ] **Auto Assign**, **Assign Picker ▼**, **Reassign** → **Auto Reassign** / **Select Picker** / Cancel (gated assign)
- [ ] **Prev / Next** pagination (50/page)
- [ ] 🐞 "Picker" column shows customer name; assign failures not shown

#### Store Directory — `/stores` (Cards 4 | Tables 0 | Actions 1)
**Cards:** Dark stores, Open, At risk, Inactive. **Tabs:** All stores, At risk, Low stock
- [ ] Click store card → detail panel with Staff Members list
- [ ] 🐞 Capacity/Active orders hard-coded 0; At risk always 0; Low stock lists every store; no error state

#### Store Users — `/ds-users` (Cards 0 | Tables 1 | Actions 5)
- [ ] **Add User** → Dark Store*, Full Name*, Email*, Phone, Role*, Shift*, Active → **Create User**
- [ ] Only one Manager per store (option disabled "(already assigned)")
- [ ] Status badge toggle (edit); **Remove** (delete, confirm)
- [ ] 🐞 Can't edit a user's details; no toasts

#### Store Products — `/ds-products` (Cards 4 | Tables 1 | Actions 9)
**Cards:** Available, Low stock, Out of stock, Unavailable
- [ ] **Add Product** → Dark Store*, Product search*, Qty, Low stock alert, Available → **Add to Store**
- [ ] Inline edit Stock Qty + threshold → **Save / Cancel**; Available toggle; **Remove** (confirm)
- [ ] Validation "Select a dark store first.", "Select a product."

#### Store Inventory — `/store-inv` (Cards 5 | Tables 1 | Actions 0)
**Cards:** SKUs stocked, Available, Reserved, Out of stock, Low stock. **Tabs:** All stores + one per store
- [ ] Status logic: qty 0 → Out of stock; qty ≤ threshold → Low stock; unavailable flag → Unavailable

#### Goods Requests — `/ds-request` (Cards 0 | Tables 3 | Actions 18)
**Tabs:** Active, Awaiting Receipt, Completed, Rejected
- [ ] **Refresh**, **New Request** (create) → Warehouse, product rows, **Add Row**, Notes → **Submit Request (N)**
- [ ] Card → detail modal (6-step tracker, Items / Activity Log tabs) → **Receive & Verify**
- [ ] Receive dialog: edit Received Qty, mismatch warning → **Confirm Receipt & Update Stock**
- [ ] Toasts: "Transfer request submitted to warehouse", "<ID> received — warehouse stock decreased, store stock increased"
- [ ] 🐞 Receive gated on `create` not `approve`; "Under Review" step never highlighted

#### Staging Racks — `/racks` (Cards 6 | Tables 3 | Actions 13)
**Cards:** Racks, Awaiting, Occupied, Bag slots, Slots in use, Inactive
**Tabs:** All racks, By store, Near capacity, Inactive, Report (8 tiles + 3 tables)
- [ ] **Print barcodes**, **New staging rack** → Dark Store*, Name*, Rack Identifier*, Zone*, Bag Slots (1–50) → **Create Rack**
- [ ] Card: **Print label** → **Mark as Printed**; **Set active/inactive**; **Delete** (confirm)
- [ ] 🐞 No success toasts; toggle/delete failures silent

#### Inbound to Store — `/ds-receive` (Cards 0 | Tables 3 | Actions 6)
**Tabs:** Awaiting Receipt, Received
- [ ] **Refresh**, **Receive & Verify** → **Confirm Receipt & Update Stock** → toast "<ID> received — stock added to store"
- [ ] Activity Log toggle; expand Received card
- [ ] 🐞 No permission gating — any viewer can receive stock

#### Store Stock Audit — `/ds-audit` (Cards 6 | Tables 1 | Actions 7)
**Cards:** Audits due, In progress, Completed this month, SKUs audited, Discrepancies, Accuracy. **Tabs:** Due, In progress, Completed
- [ ] See [4.1 Shared Workspace](#41-shared-workspace-page-used-by-inbound-asn-wh-transfer-wh-transfer-approve-wh-audit-ds-audit)

### 5.6 Warehouse Management

#### Warehouses — `/wh-create` (Cards 0 | Tables 0 | Actions 5)
- [ ] **Add Warehouse** → Name*, Code* (auto WH-NN), Status, Radius*, Address*, City*, State*, Pincode*, Lat*, Lng*, Open*, Close*, Max orders/day*, Max orders/hour* → **Create Warehouse**
- [ ] **Edit**, **Delete** (confirm); 🐞 no toasts

#### Warehouse Products — `/wh-products` (Cards 4 | Tables 1 | Actions 8)
**Cards:** Available, Low stock, Out of stock, Unavailable
- [ ] **Add Product** → Warehouse*, Product*, Qty, Low stock alert, Available → **Add to Warehouse**
- [ ] Inline Stock Qty edit **Save/Cancel**; Available toggle; **Remove** (confirm)

#### Central Warehouse — `/wh` (Cards 6 | Tables 0 | Actions 0)
**Rack tiles:** Bins, Occupied, Free, Distinct SKUs, Fill, Zone
- [ ] Expand zone → racks; select rack → bin grid; fill ≥ 90% amber
- [ ] 🐞 API error shows empty state; breadcrumb "WH-01 Bommasandra" hard-coded

#### Warehouse Inventory — `/wh-inv` (Cards 0 | Tables 1 | Actions 0)
**Tabs:** All SKUs, Low stock, Out of stock
- [ ] 🐞 "All SKUs" excludes low/out-of-stock items; Batch/Expiry always "—"

#### Receiving — `/inbound` (Cards 6 | Tables 1 | Actions 7)
**Tiles:** Expected, Received, Accepted, Rejected, Variance, Fill rate
- [ ] Workspace/List toggle; select GRN
- [ ] (gated approve) **Start receiving**, **Verify quantity**, **Send to QC**, **Accept**, **Reject**, **Raise debit note**, **Generate GRN**
- [ ] 🐞 Tiles always "—", line items always empty; all buttons enabled at every status; no error toast

#### Expected Stock — `/inbound-asn` (Cards 6 | Tables 1 | Actions 3)
**Cards:** Expected today, Arriving now, Scheduled, Units expected, Suppliers, Fill rate. **Tabs:** Today, This week, Overdue
- [ ] See [4.1](#41-shared-workspace-page-used-by-inbound-asn-wh-transfer-wh-transfer-approve-wh-audit-ds-audit)

#### Goods Requests — `/wh-approvals` (Cards 0 | Tables 3 | Actions 15)
**Tabs:** Action needed, In transit, Completed, Rejected
- [ ] **Refresh**; **Accept** (approve) → Approved Qty → **Confirm Accept**
- [ ] **Reject** (reject) — 🐞 fires immediately, no confirm, no reason
- [ ] **Pack Items** (assign) → Packed Qty → **Confirm Packed**
- [ ] **Dispatch** (assign) → Driver, Phone, Vehicle → **Confirm Dispatch** (🐞 no validation)
- [ ] Toasts "{id} accepted / rejected / marked as packed / dispatched"

#### Store Transfers — `/transfers` (Cards 0 | Tables 1 | Actions 2)
- [ ] Kanban columns: Pending approval, Approved, Picking, In transit, Completed
- [ ] **Advance** (approve) → "{id} moved to {status}"
- [ ] **New transfer** — 🐞 toast only, nothing saved

#### Warehouse Transfers — `/wh-transfer` (Cards 6 | Tables 1 | Actions 3)
**Cards:** Active transfers, In progress, Completed today, Delayed, Units moved, Accuracy. **Tabs:** Active, Completed, Discrepancy

#### Transfer Approvals — `/wh-transfer-approve` (Cards 6 | Tables 1 | Actions 3)
**Cards:** Pending, Urgent, Normal, Approved today, Rejected, Value. **Tabs:** Pending, Approved, Rejected
- [ ] 🐞 No Approve / Reject buttons despite page name

#### Warehouse Audit — `/wh-audit` (Cards 6 | Tables 1 | Actions 3)
**Cards:** Audits due, In progress, Completed this month, SKUs audited, Discrepancies, Accuracy. **Tabs:** Due, In progress, Completed

#### Warehouse Users — `/wh-users` (Cards 0 | Tables 1 | Actions 5)
- [ ] **Add User** → Warehouse*, Link to system user (optional), Full Name*, Email*, Phone, Role*, Shift*, Active → **Create User**
- [ ] One manager per warehouse; status toggle; **Remove** (confirm)

#### Vendors — `/vendors` (Cards 3 | Tables 1 | Actions 7)
**Cards:** Vendors, Active, On hold. **Tabs:** All vendors, Performance, Quality issues, Documents, Onboarding
- [ ] **Approve vendor** (edit + approve), **Place on hold**, **Offboard vendor** (🐞 no confirm)
- [ ] **Record quality issue**, **Request documents**, **Review performance** → info toast only
- [ ] **+ New vendor** → 🐞 error toast "Vendor create is not connected…"

### 5.7 Container Stalls (all ops-engine pages — see [5.11](#511-common-ops-engine-behaviour-20-delivery--container-stall-pages))

| Submodule | KPI cards (6 each) | Tabs | Record actions | Bulk actions |
|---|---|---|---|---|
| Network Overview `/stall-overview` | Areas, Container stalls, Active, Interactions today, First orders, Conversion rate | Network today, By area, Funnel, Alerts | Export view only (read-only) | — |
| Areas & Mapping `/stall-areas` | Areas, Main dark stores, Container stores, Stores total, Container stores live, Attributed revenue | All areas, Complete, Gaps, Under review | Map dark store, Plan stalls, Set area target, Review performance | — |
| Stall Directory `/stalls` | Stalls, Active, Setup pending, Temporarily closed, Maintenance, Interactions today | All, Active, Setup pending, Closed & maintenance, Unassigned, Top performing | Assign employee, Change status, Assign advertisement, Allocate samples, Edit stall, Close temporarily, Deactivate stall | Assign ad, Allocate samples, Export, Change status |
| Stall Employees `/stall-staff` | Employees, Active, On leave, Unassigned, Avg fixed salary, Avg incentive | All, Active, Unassigned, On leave, Top converters | Assign to stall, Reassign stall, Set fixed salary, Mark on leave, Review performance, Suspend | Assign to stall, Set salary, Export |
| Customer Conversions `/stall-conv` | Interactions today, App downloads, Registrations, First orders, Delivered, Interaction to order | Today's, Completed, Dropped after download, Registered no order, Order failed | View attribution, Open customer, Reattribute, Flag as invalid | Export, Flag as invalid |
| Stall Orders `/stall-orders` | Stall orders today, Revenue attributed, AOV, First orders, Failed, Share of area orders | All, First orders, Repeat, Delivered, Failed | Open order, View attribution, Reattribute | Export |
| Advertisements `/stall-ads` | Campaigns, Running, Scheduled, Ended, Stalls covered, Spend this month | All, Running, Scheduled, Draft, Ended | Assign to stalls, Schedule, Replace creative, Extend window, End campaign | Assign, Schedule, End |
| Product Samples `/stall-samples` | Active allocations, Units allocated, Distributed, Remaining, Exhausted, Distribution rate | Active, Exhausted, Awaiting approval, Reconciled | Approve, Allocate, Record distribution, Reconcile, Reorder | Approve, Reorder, Export |
| Incentive Rules `/stall-incentives` | Active rules, Conversion-based, Volume-based, Scheduled, Conflicts, Latest version | Active, Conversion, Volume, Scheduled, Version history | Preview, Create new version, Submit for approval, Approve, Schedule, Expire | — |
| Employee Earnings `/stall-earnings` | August payable, Fixed salary, Incentives, Employees, On hold, Avg incentive | August payable, Incentive detail, Approved, On hold, Paid history | View calculation, Approve, Adjust incentive, Hold payment, Release with salary | Approve, Export, Hold |

- [ ] Each record action opens its dialog, required fields enforced, status/column updates after submit
- [ ] Create (New <entity>) available on Areas, Stalls, Employees, Ads, Samples, Incentive Rules; Delete on Areas, Stalls, Employees, Ads
- [ ] Open order → `/orders?q=<id>`; Open customer → `/customers`
- [ ] 🐞 Breadcrumbs differ from sidebar: "Areas & Dark Store Mapping", "Orders Generated"

### 5.8 Stall Managers

#### Stall Managers — `/stall-managers` (Cards 0 | Tables 2 | Actions 7)
- [ ] **Add container stall** (create): Dark store*, Stall name*, Address* → **Create stall**
- [ ] **Add stall manager** (create): Stall*, Full name*, Email*, Mobile (10 digits), Password → **Create login** → credentials banner → **Dismiss**
- [ ] Manager row: **Deactivate/Reactivate**, **Reset password** → **Save**, **Delete** (confirm)
- [ ] Stall row: **Deactivate/Activate stall**, **Delete** (confirm, warns records removed)
- [ ] 🐞 No success toasts; one row's spinner shows on all rows

#### Stall Records — `/stall-records` (Cards 4 | Tables 2 | Actions 1)
**Cards:** Customers recorded, Downloaded the app, Placed an order, No order yet
- [ ] Area / stall filters (stall resets on area change); **Delete** record (confirm) refreshes KPIs
- [ ] No order yet = total − ordered

### 5.9 My Stall

#### My Dashboard — `/stall-home` (Cards 8 | Tables 1 | Actions 1)
**Cards:** Your customers, You recorded an app download, You recorded an order, You added today; Customers in the area, Downloaded the app, Placed an order, Added today
- [ ] **My records** → `/stall-my-records`

#### My Records — `/stall-my-records` (Cards 0 | Tables 1 | Actions 3)
- [ ] **Add record** → Stall, Customer name*, Mobile*, Locality*, Note, Downloaded app, Placed order → **Save record**
- [ ] Order = Yes forces App = Yes; App = No forces Order = No
- [ ] **Edit / Delete** only on own records ("Area record" otherwise)

### 5.10 Delivery

#### Riders & Live — `/riders` (Cards 6 | Tables 4 | Actions 6)
**Cards:** Riders online, On delivery, Available, Delayed, Unassigned orders, On-time
**Tabs:** Live deliveries, Live GPS, Rider directory, Performance, Earnings, Incidents
- [ ] **Assign order / Reassign order** (assign) → choose order → **Confirm Assignment** → "Order assigned to X"
- [ ] **Call rider**, **Mark on break**, **Approve settlement**, **Raise incident** → 🐞 toast only
- [ ] Live GPS map: markers update via socket, drop after ~90 s idle
- [ ] 🐞 Fleet map says Bengaluru, GPS map defaults to Chennai

#### Live Deliveries — `/deliveries` (Cards 6 | Tables 1 | Actions 1)
**Cards:** Active, Out for delivery, Picked up, Assigned, Exceptions, Avg delivery (🐞 always "—")
**Tabs:** All, Assigned, Out for delivery, Picked up, Delivered, Exception
- [ ] **Search** button applies search; auto-refresh 30 s

#### Bulk Orders — `/bulk-orders`, `/bulk-orders/:id` (Cards 7 | Tables 2 | Actions 10)
**Cards:** Total, Pending, Processing, Ready for Delivery, Out for Delivery, Delivered, Cancelled
**Filters:** Bulk order ID, Customer, Delivery status, Payment status, From, To → **Reset / Search**
- [ ] **Create bulk order** (edit) → customer, contact, phone, email, address, store, payment, date, slot, item rows → **Create order**
- [ ] Validation: "Enter a valid phone number", "Delivery date can't be in the past", "Add at least one item with a quantity"
- [ ] Row **View**, **Manage** (disabled on Delivered/Cancelled)
- [ ] Detail: primary next-step button (Mark as processing → Assign picker → Mark as ready → Assign rider → Mark out for delivery → Mark as delivered)
- [ ] **Assign/Reassign picker**, **Assign/Reassign rider**, **Update status**, **Cancel order** (confirm)
- [ ] Totals + GST maths correct; filters survive Back

#### Zones & Maps — `/zones` (Cards 3 | Tables 1 | Actions 3)
**Cards:** Total zones, Active, Inactive. **Filters:** Search, City, Status
- [ ] **Add zone** / **Edit** → Name*, Code, City*, Type, Status, Color, Area → **Create zone / Save changes**
- [ ] **Delete** → "Deactivate zone" → "Zone deactivated"
- [ ] 🐞 No map on page; status options have inconsistent capitalisation

#### Bulk-delivery ops-engine pages

| Submodule | KPI cards (6 each) | Tabs | Record actions | Bulk actions |
|---|---|---|---|---|
| Bulk Delivery Board `/bd-overview` | Orders ready to batch, Batches today, Vehicles on route, Stops planned, Exceptions, Vehicle utilisation | Board today, By area, Batch funnel, Alerts | Export view only | — |
| Bulk Order Queue `/bd-queue` | Eligible orders, Suggested into batches, Unbatched, Window at risk, Areas, Avg wait | All eligible, Suggested, Unbatched, Window at risk, Not eligible | Group into batch, Add to existing batch, Remove from batch, Mark priority, Exclude from bulk | Group, Priority, Export |
| Delivery Batches `/bd-batches` | Batches today, In transit, Completed, Over capacity, Avg orders/batch, Avg route | All, Awaiting dispatch, In transit, Completed, Over capacity, Cancelled | Assign vehicle, Assign operator, Optimise route, Dispatch checklist, Dispatch, Pause, Resume, Split, Cancel | Assign vehicle, Optimise, Dispatch, Cancel |
| Load Planning `/bulk-dispatch` | Loads today, Assigned, In progress, Bags to load, Vehicles, On time | Today's loads, Assigned, Completed | Match vehicle, Assign driver, Split into trips, Dispatch load | Match, Dispatch, Export |
| Run Sheet & Stops `/bd-stops` | Stops on this run, Delivered, Failed, Skipped — retry, Pending, Avg per stop | Run sheet, Delivered, Failed & skipped, Pending, Re-queued | Mark delivered, Reattempt, Skip, Call customer, Move to tomorrow, Re-queue, Report issue | Reattempt, Export, Skip |
| Route Planning `/bd-route` | Stops in batch, Batch on board, Optimised distance, Est. duration, Locked stop, Saved vs manual | Optimised sequence, Manual order, Route comparison, Constraints | Optimise, Lock, Unlock, Move, Add, Remove stop, Compare, Apply route | — |
| Live Vehicle Tracking `/bd-track` | Vehicles on route, Stops remaining, Running late, Paused, Avg stop time, Stops on time | On route, Running late, At a stop, Paused, Returned | Track live, Call operator, Notify customer, Skip stop, Re-route, Pause, Close trip | Notify, Export, Pause |
| Vehicle Operators `/bd-ops` | Operators, On route, Available, Off duty, Licence expiring, Avg stops/trip | All, On route, Available, Off duty, Licence check | Assign vehicle, Assign batch, Renew licence, Mark off duty, Review performance | — |
| Delivery Exceptions `/bd-exceptions` | Open, Customer unavailable, Vehicle issue, Address problem, Route blocked, Avg resolution | Open, Customer issues, Vehicle & route, Resolved today | Reattempt, Skip, Re-route, Reassign to rider, Return to store, Refund, Escalate, Resolve | Reattempt, Skip, Resolve |
| Delivery Fleet `/vehicles` | Vehicles, E-autos, Bikes, Cycles, On a bulk run, Docs expiring | All, E-auto, Bike, Cycle, Charging & service, Documents | Assign to store, Assign driver, Set mode, Log maintenance, Renew document, Mark available, Retire | Assign store, Log maintenance, Export |

- [ ] 🐞 Load Planning "Assign driver" offers cycle/bike modes for a B2B load
- [ ] 🐞 Operator with expired licence can still be assigned (not enforced)
- [ ] Close trip sets Stops left 0 → "Trip closed"; actions on closed records blocked

### 5.11 Common ops-engine behaviour (20 Delivery & Container Stall pages)
- [ ] Hint card; "System-generated — read only" pill on read-only screens
- [ ] 6 KPI cards (empty strip if KPI API fails)
- [ ] Tab chips (`?tab=`), search (`?q=`), Status dropdown (`?status=`), **Clear**, record counter
- [ ] Workspace / List toggle; List table sortable, 10/page; row → `/<route>/:recordId`
- [ ] Row checkboxes + bulk bar ("Mixed statuses — showing actions valid for all")
- [ ] **Export** dialog (Rows, Format, Deliver, Note) → 🐞 always downloads CSV regardless of format
- [ ] Action dialog: required fields "<Field> is required."; destructive actions have red Submit; toast "<Action> — <id>"
- [ ] **New <entity>** / **Edit** form: first column required and locked on edit; whole-number validation; duplicate ID error
- [ ] Detail page: Back, status badge, primary action, **Mark <next stage>**, **Edit**, **Delete** (confirm), stage stepper, Linked records, Activity
- [ ] Unknown record ID → "<Entity> <id> not found"
- [ ] User without edit/assign/approve sees no action buttons

### 5.12 Workforce

#### Rider Approvals — `/rider-approvals` (Cards 5 | Tables 0 | Actions 19)
**Cards:** Awaiting review, Documents required, Approved this week, Rejected, SLA breached
**Tabs:** All, Needs review, Documents required, Approved, Rejected
- [ ] **Approve rider** (approve), **Start review / Complete review** (4 checkboxes), **Request information** (7 items), **Assign reviewer** (assign), **Reject application**
- [ ] Face / Vehicle / each KYC document: **Approve**, **Reject** → reason → **Confirm**
- [ ] 🐞 Complete review → "Confirm & Approve" approves without approve permission
- [ ] 🐞 Reject doesn't require a reason; "Approved this week" counts all approved; rider copy says "picker"

#### Picker Approvals — `/picker-approvals` (Cards 5 | Tables 0 | Actions 17)
- [ ] Same as Rider Approvals without Vehicle Check; button "Approve picker"
- [ ] 🐞 Assign reviewer for pickers is not saved (lost on refresh)

#### Rider Directory — `/rider-dir` (Cards 4 | Tables 0 | Actions 2)
**Cards:** Riders, On delivery, Available, Suspended. **Tabs:** All, Available, On delivery, Offline, Suspended
- [ ] Card click → `/rider-dir/:id`; **Suspend / Reactivate** (edit) moves tab; online timer ticks

#### Rider Detail — `/rider-dir/:riderId` (Cards 11 | Tables 11 | Actions 15)
**Cards:** Delivered, Rider cancels, Failed, On-time, Avg delivery, Avg rating, Distance, Earnings, COD collected, Online time, Active days
**Tabs:** Overview, Orders, Bulk batches, Online & shifts, Earnings & payouts, COD cash, Tracking, Onboarding & KYC, Support, Activity log
- [ ] **Back**, **Refresh**, **Suspend** (reason modal) / **Reactivate**, Prev/Next month
- [ ] Expand order row / batch row; document **Approve / Reject** (reason); **Add note** (≤ 1000 chars)
- [ ] Invalid ID → "No rider account found…"

#### Picker Directory — `/picker-dir` (Cards 4 | Tables 0 | Actions 2)
**Cards:** Pickers, On shift, Picking now, Suspended. **Tabs:** All, Picking now, Available, Offline, Under review
- [ ] Auto-refresh 20 s; 🐞 no Suspended tab

#### Picker Detail — `/picker-dir/:pickerId` (Cards 9 | Tables 2 | Actions 6)
**Cards:** Days present, Working hours, Overtime, Break time, Break overrun, Orders picked, Avg pick time, Absent, Late days
**Tabs:** Work calendar, Hours OT & breaks, Order history, KYC & documents
- [ ] **Back**, **Suspend / Reactivate** (no reason), Prev/Next month, click calendar day → filters, clear day chip

#### Rider Earnings — `/rider-earn` (Cards 3 | Tables 0 | Actions 1)
**Cards:** This week's payout, Riders in run, On hold. **Tabs:** This week, Payout run, Pending approval, Paid, Adjustments, On hold
- [ ] **Approve** (approve) on Pending lines; 🐞 API error shows empty state; no error toast

#### Picker Earnings — `/picker-earn` (Cards 6 | Tables 0 | Actions 2)
**Cards:** Monthly payroll, Fixed salary, OT this month, Pickers, Pending approval, In payout run
- [ ] **OT rules** → `/earn-rules` (Picker rules tab); **Approve**
- [ ] 🐞 Approve calls a withdrawal endpoint

#### Earning Rules — `/earn-rules` (Cards 6 | Tables 0 | Actions 10)
**Cards:** Active rules, Rider rules, Picker rules, Scheduled, Conflicts, Picker salary
- [ ] **New rule** → name, applies to, component, condition, amount, scope → **Create rule**
- [ ] **Submit for approval**, **Approve rule**, **Schedule rule**, **Resolve conflict**, **Expire rule**, **Delete rule** (confirm)
- [ ] Preview calculation; 🐞 buttons never disabled by status

#### Shift Templates — `/shifts` (Cards 3 | Tables 0 | Actions 14)
**Cards:** Templates, Active, In this view. **Tabs:** All templates, Active, Draft & retired
- [ ] **New template** (weekly days or specific dates, Add / remove chip / Clear all) → **Create template**
- [ ] **Activate**, **Edit** → **Save changes**, **Duplicate**, **Delete** (confirm), **Open** (🐞 toast only)
- [ ] 🐞 Empty name blocks create silently; KPIs count rider templates

#### Roster & Assignment — `/roster` (Cards 6 | Tables 0 | Actions 10)
**Cards:** Rostered, Confirmed, Unfilled, No-shows, Swap requests, Fill rate
- [ ] Date picker; **Unfilled only** chip
- [ ] **Add to roster** → date + template → Assign dialog → **Assign N pickers**
- [ ] **Assign picker**, **Fill gap**, remove picker (×), **Remove / Move here** in dialog
- [ ] **Remind** → 🐞 toast only; 🐞 no way to approve swap requests

#### Rider Support / Picker Support — `/rider-support`, `/picker-support` (Cards 4 | Tables 0 | Actions 10 each)
**Cards:** Open, Urgent, Waiting, Escalated. **Tabs:** My queue, Open, Urgent (P1), Waiting, Escalated, Resolved
- [ ] Mode switch Tickets / Live chat (unread badge)
- [ ] **Reply**, **Add note** (edit), **Escalate**, **Resolve ticket**, **Close ticket**
- [ ] Rider: **Adjust earning** / Picker: **Raise scanner ticket** → 🐞 toast only
- [ ] Live chat: **Send** (Enter), **Resolve / Reopen chat**; filters Open / Unread / Resolved / All
- [ ] 🐞 "My queue" shows all tickets

#### Weekly Payout Runs — `/payouts` (hidden) (Cards 3 | Tables 0 | Actions 2)
- [ ] **Release run**, per-line **Approve** (approve)
- [ ] 🐞 Uses vendor-payment endpoints, not workforce payouts

### 5.13 Monitoring

#### Exception Centre — `/exceptions` (Cards 2 | Tables 1 | Actions 15)
**Cards:** Exceptions, In this view. **Tabs:** All open, Order stuck, Payment, Picking/packing, Delivery, Resolved
- [ ] Workspace (Critical / High / Medium groups) and List views show same rows
- [ ] **Assign to me**, **Reassign ⋯** (assign); open detail; **← Back to centre**
- [ ] **Mark resolved** — 🐞 doesn't actually resolve
- [ ] **Assign owner**; **Retry payment**, **Reassign picker/rider**, **Notify customer**, **Issue refund**, **Escalate** → 🐞 toast only
- [ ] Jump to source: Order, Dark store, Owner queue; refresh every 8 s

#### Scanner Operations — `/scanner` (Cards 2 | Tables 0 | Actions 0)
**Cards:** Devices, Scan events. **Tabs:** Devices, Scan activity, Exceptions, Audit
- [ ] Read-only; refresh 8 s; 🐞 no error state

#### Product Barcodes — `/barcodes` (Cards 0 | Tables 0 | Actions 4)
- [ ] Search (Enter), **Refresh**, **Print all**, per-card **Print** (80×40 mm labels)
- [ ] Barcodes scan correctly; 🐞 product with no barcode shows "Allow pop-ups" toast

#### Alerts — `/notifications` (Cards 4 | Tables 1 | Actions 2)
**Cards:** Critical, Warning, Information, Resolved. **Tabs:** Templates, Rules, Channels, Delivery log
- [ ] **Pause / Activate** (edit); **Send test** (edit + create) — 🐞 calls retry endpoint
- [ ] 🐞 Delivery log List view uses wrong column headers

#### Audit Logs — `/audit` (Cards 2 | Tables 0 | Actions 0)
**Cards:** Events, In this view. Role chips × Category chips (AND)
- [ ] 🐞 Hard limit 200 events, no pagination/search/date

### 5.14 Analytics
All 5 reports: range buttons 24h / 7d / 30d (default) / 90d; **Export** dropdown Excel / CSV / PDF / JSON → file `selorg-<report>-<range>.<ext>`.

| Report | Cards | Tables | Charts |
|---|---|---|---|
| Overall `/rpt-overall` | Total Revenue, Total Orders, Avg Order Value, Revenue Growth, Orders Growth | Financial Summary, Revenue Breakdown | 0 |
| Sales `/rpt-sales` | Total Revenue, Total Orders, Top Category, Products Tracked | Top Products (top 50), Category Breakdown, Growth Trends | 0 |
| Operations `/rpt-ops` | Fulfillment Rate, Cancellation Rate, Avg Delivery Time, On-time Rate | Peak Hours (7d), Regional Performance | 0 |
| Employee `/rpt-people` | Total Orders Delivered (🐞 always "—"), Fulfillment, Cancellation, On-time | Picker Performance, Rider Performance | Peak Hour Heatmap |
| Customer `/rpt-customer` | Total Customers, New Customers, Avg LTV, Retention, Churn | Payment Methods, Regional Breakdown | 0 |

- [ ] Range change reloads every section; colour thresholds correct; each export format downloads

#### All Reports — `/reports` (Cards 0 | Tables 0 | Actions 40)
- [ ] 6 tabs with 3 / 1 / 2 / 1 / 1 / 2 report cards (Operations, Supply chain, Sales, Inventory, Rider, Finance)
- [ ] Each of 10 reports × 4 formats downloads a valid file

### 5.15 System

#### Users — `/users` (Cards 5 | Tables 1 | Actions 19)
**Cards:** Admin users, Active, Invited, Deactivated, Flagged. **Tabs:** Admin users, Invites, Access review, Deactivated
- [ ] **+ New admin user** → Full name*, Email*, Temp password* (≥ 6), Department, Role (+ Dark store / Stall / Warehouse) → **Send verification code** → 6-digit code → **Verify and create**
- [ ] **Deactivate / Reactivate user**, **Delete user** (confirm)
- [ ] **Edit role**, **Change scope**, **Resend invite**, **Reset password**, **Force 2FA**, **Export access list** → 🐞 not connected (error toast)

#### Roles & Permissions — `/roles` (Cards 5 | Tables 1 | Actions 7)
**Cards:** Roles, Users assigned, With refund rights, With approve rights, Changed from defaults
- [ ] Select role → matrix; toggle cell (granting any action grants view; removing view removes all)
- [ ] **Discard**, **Save** → sidebar/pages follow new permissions; **Reset to defaults** (confirm)
- [ ] Super Admin cells disabled
- [ ] 🐞 Switching roles discards unsaved changes without warning; load failure has no Retry

#### Account Settings — `/account` (hidden) (Cards 0 | Tables 0 | Actions 14)
**Tabs:** Profile, Security, Notifications (6 toggles), Sessions, Appearance
- [ ] **Sign out** (confirm), Theme toggle, Sidebar toggle, notification toggles → "Preference saved"
- [ ] **Change password** validation; 🐞 valid submit always errors "Password change is not available from this screen"

---

## 6. Pre-logged defects found during code review

| # | Page | Defect | Severity |
|---|---|---|---|
| 1 | Orders | Initiate refund and Contact customer always fail | High |
| 2 | Orders | Unknown order ID silently opens first order; rack "DS01-R05" hard-coded | Medium |
| 3 | Orders | Export shows toast only, no file | Medium |
| 4 | Picking | "Ready" card always 0, Exceptions tab always empty | Medium |
| 5 | Picking | Reassign shows success even when API fails | High |
| 6 | Returns | API errors shown as empty list; KPIs stale after approve/reject | High |
| 7 | Products | MRP / Sale price / HSN required marks not enforced | Medium |
| 8 | Categories | Edit clears description and re-enables disabled category | High |
| 9 | Promotions | Free-delivery coupon cannot be created | High |
| 10 | Home Page Builder | Remove section has no confirmation | Low |
| 11 | Store Orders | "Picker" column shows customer name | Medium |
| 12 | Store Directory | Capacity/active orders hard-coded; At risk always 0; Low stock lists all | Medium |
| 13 | Inbound to Store | No permission check on receiving stock | High |
| 14 | Goods Requests (DS) | Receive gated on `create` instead of approve | Medium |
| 15 | Workspace pages (5) | Config 404 → "No data configured"; New record is local only; Export not connected | High |
| 16 | Warehouse Inventory | "All SKUs" excludes low/out-of-stock items | Medium |
| 17 | Receiving | Summary tiles and line items always empty; all actions enabled at any status | High |
| 18 | Goods Requests (WH) | Reject with no confirm/reason; dispatch without validation | Medium |
| 19 | Store Transfers | New transfer saves nothing | Medium |
| 20 | Transfer Approvals | No Approve / Reject actions | High |
| 21 | Vendors | New vendor not connected; 3 info buttons toast only; offboard without confirm | Medium |
| 22 | Riders & Live | 4 buttons toast only; map city mismatch | Low |
| 23 | Live Deliveries | Avg delivery always "—" | Low |
| 24 | Load Planning | Assign driver offers cycle/bike for B2B | Low |
| 25 | Zones & Maps | No map; inconsistent status capitalisation | Low |
| 26 | Ops engine | Export always CSV regardless of chosen format | Low |
| 27 | Rider Approvals | Complete review approves without approve permission | **Critical** |
| 28 | Rider Approvals | Reject doesn't require reason; rider copy says "picker" | Medium |
| 29 | Picker Approvals | Assign reviewer not saved | High |
| 30 | Picker Earnings | Approve calls withdrawal endpoint | High |
| 31 | Payout Runs | Uses vendor-payment endpoints | High |
| 32 | Roster | No way to approve swap requests; Remind toast only | Medium |
| 33 | Rider/Picker Support | "My queue" shows all tickets; Adjust earning / Raise scanner ticket toast only | Medium |
| 34 | Exception Centre | Mark resolved doesn't resolve; 6 action buttons toast only | High |
| 35 | Alerts | Send test calls retry endpoint; wrong headers on Delivery log | Medium |
| 36 | Product Barcodes | No-barcode print shows misleading pop-up toast | Low |
| 37 | Employee Report | "Total Orders Delivered" always "—" | Low |
| 38 | Users | 6 detail buttons not connected | Medium |
| 39 | Account | Change password always fails | Medium |
| 40 | Topbar | Global search not wired; bell badge never shows | Medium |
| 41 | Login / OTP | Forgot password dead link; `/otp` unreachable | Low |
| 42 | Many pages | Shared loading flag — spinner shows on every row's button | Low |

---

## 7. Sign-off

| Module | Tester | Date | Pass | Fail | Blocked | Notes |
|---|---|---|---|---|---|---|
| Command Centre | | | | | | |
| Order Management | | | | | | |
| Customers | | | | | | |
| Catalog & Content | | | | | | |
| Dark Stores | | | | | | |
| Warehouse Management | | | | | | |
| Container Stalls | | | | | | |
| Stall Managers | | | | | | |
| My Stall | | | | | | |
| Delivery | | | | | | |
| Workforce | | | | | | |
| Monitoring | | | | | | |
| Analytics | | | | | | |
| System | | | | | | |
| Detail & hidden pages | | | | | | |
