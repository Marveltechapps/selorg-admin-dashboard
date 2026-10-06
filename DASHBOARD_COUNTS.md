# Selorg Admin Dashboard — Overall Counts

Prepared 06 Oct 2026 from the source code (`src/app/router/router.tsx`, `src/constants/nav.ts`, `src/modules/**/pages`). Test steps for each page are in [QA_TEST_DOCUMENT.md](./QA_TEST_DOCUMENT.md).

**How things are counted**
- **Cards:** KPI, stat or summary tiles only. Record cards (a product card, a store card) don't count.
- **Tables:** data grids, including tables inside dialogs.
- **Actions:** every clickable control that does something, including dialog Submit and Cancel buttons. Tabs, filter chips, view toggles and pagination don't count.

## 1. Overall

| Item | Count |
|---|---|
| Modules (sidebar groups) | 15 |
| Sidebar submodules | 89 |
| Detail / hidden pages | 8 |
| **Total screens** | **97** |
| **KPI cards** | **415** |
| **Tables** | **105** |
| **Actions** | **809** |

## 2. Per module

| # | Module | Submodules | Cards | Tables | Actions |
|---|---|---|---|---|---|
| 1 | Command Centre | 1 | 10 | 1 | 24 |
| 2 | My store (reuses Picker/Rider Directory) | 2 | — | — | — |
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

The 2 "My store" items are counted once, under Workforce, so the total is 97 screens rather than 99.

## 3. Per submodule

### 3.1 Command Centre — 1 submodule
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Operations Dashboard | `/dashboard` | 10 | 1 | 24 |
| **Subtotal** | | **10** | **1** | **24** |

### 3.2 My store — 2 submodules (store-scoped users only)
| Submodule | Route | Same page as |
|---|---|---|
| Pickers | `/picker-dir` | Workforce › Picker Directory |
| Riders | `/rider-dir` | Workforce › Rider Directory |

### 3.3 Order Management — 3 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Orders | `/orders` | 0 | 2 | 20 |
| Picking | `/picking` | 3 | 0 | 6 |
| Packed & Racked | `/bags` | 3 | 0 | 4 |
| **Subtotal** | | **6** | **2** | **30** |

### 3.4 Customers — 4 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Customers | `/customers` | 4 | 2 | 9 |
| Support | `/support` | 6 | 1 | 30 |
| Returns & Refunds | `/returns` | 6 | 0 | 10 |
| Payments & Finance | `/payments` | 6 | 1 | 6 |
| **Subtotal** | | **22** | **4** | **55** |

### 3.5 Catalog & Content — 6 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Products | `/catalog` | 4 | 1 | 26 |
| Categories | `/categories` | 5 | 1 | 13 |
| Promotions | `/promotions` | 6 | 2 | 10 |
| Home Page Builder | `/cms-home` | 6 | 1 | 30 |
| Media Library | `/cms-media` | 5 | 0 | 8 |
| Master Sheet | `/mastersheet` | 0 | 1 | 8 |
| **Subtotal** | | **26** | **6** | **95** |

### 3.6 Dark Stores — 10 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Dark Store Network | `/ds-overview` | 0 | 0 | 6 |
| Store Orders | `/ds-orders` | 6 | 1 | 11 |
| Store Directory | `/stores` | 4 | 0 | 1 |
| Store Users | `/ds-users` | 0 | 1 | 5 |
| Store Products | `/ds-products` | 4 | 1 | 9 |
| Store Inventory | `/store-inv` | 5 | 1 | 0 |
| Goods Requests | `/ds-request` | 0 | 3 | 18 |
| Staging Racks | `/racks` | 6 | 3 | 13 |
| Inbound to Store | `/ds-receive` | 0 | 3 | 6 |
| Store Stock Audit* | `/ds-audit` | 6 | 1 | 7 |
| **Subtotal** | | **31** | **14** | **76** |

### 3.7 Warehouse Management — 13 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Warehouses | `/wh-create` | 0 | 0 | 5 |
| Warehouse Products | `/wh-products` | 4 | 1 | 8 |
| Central Warehouse | `/wh` | 6 | 0 | 0 |
| Warehouse Inventory | `/wh-inv` | 0 | 1 | 0 |
| Receiving | `/inbound` | 6 | 1 | 7 |
| Expected Stock* | `/inbound-asn` | 6 | 1 | 3 |
| Goods Requests | `/wh-approvals` | 0 | 3 | 15 |
| Store Transfers | `/transfers` | 0 | 1 | 2 |
| Warehouse Transfers* | `/wh-transfer` | 6 | 1 | 3 |
| Transfer Approvals* | `/wh-transfer-approve` | 6 | 1 | 3 |
| Warehouse Audit* | `/wh-audit` | 6 | 1 | 3 |
| Warehouse Users | `/wh-users` | 0 | 1 | 5 |
| Vendors | `/vendors` | 3 | 1 | 7 |
| **Subtotal** | | **43** | **13** | **61** |

### 3.8 Container Stalls — 10 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Network Overview | `/stall-overview` | 6 | 1 | 1 |
| Areas & Mapping | `/stall-areas` | 6 | 1 | 9 |
| Stall Directory | `/stalls` | 6 | 1 | 12 |
| Stall Employees | `/stall-staff` | 6 | 1 | 11 |
| Customer Conversions | `/stall-conv` | 6 | 1 | 6 |
| Stall Orders | `/stall-orders` | 6 | 1 | 5 |
| Advertisements | `/stall-ads` | 6 | 1 | 10 |
| Product Samples | `/stall-samples` | 6 | 1 | 9 |
| Incentive Rules | `/stall-incentives` | 6 | 1 | 10 |
| Employee Earnings | `/stall-earnings` | 6 | 1 | 8 |
| **Subtotal** | | **60** | **10** | **81** |

### 3.9 Stall Managers — 2 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Stall Managers | `/stall-managers` | 0 | 2 | 7 |
| Stall Records | `/stall-records` | 4 | 2 | 1 |
| **Subtotal** | | **4** | **4** | **8** |

### 3.10 My Stall — 2 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| My Dashboard | `/stall-home` | 8 | 1 | 1 |
| My Records | `/stall-my-records` | 0 | 1 | 3 |
| **Subtotal** | | **8** | **2** | **4** |

### 3.11 Delivery — 14 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Riders & Live | `/riders` | 6 | 4 | 6 |
| Live Deliveries | `/deliveries` | 6 | 1 | 1 |
| Bulk Delivery Board | `/bd-overview` | 6 | 1 | 1 |
| Bulk Order Queue | `/bd-queue` | 6 | 1 | 8 |
| Bulk Orders | `/bulk-orders` | 7 | 2 | 10 |
| Delivery Batches | `/bd-batches` | 6 | 1 | 13 |
| Load Planning | `/bulk-dispatch` | 6 | 1 | 8 |
| Run Sheet & Stops | `/bd-stops` | 6 | 1 | 10 |
| Route Planning | `/bd-route` | 6 | 1 | 11 |
| Live Vehicle Tracking | `/bd-track` | 6 | 1 | 9 |
| Vehicle Operators | `/bd-ops` | 6 | 1 | 9 |
| Delivery Exceptions | `/bd-exceptions` | 6 | 1 | 11 |
| Delivery Fleet | `/vehicles` | 6 | 1 | 12 |
| Zones & Maps | `/zones` | 3 | 1 | 3 |
| **Subtotal** | | **82** | **18** | **112** |

### 3.12 Workforce — 11 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Rider Approvals | `/rider-approvals` | 5 | 0 | 19 |
| Picker Approvals | `/picker-approvals` | 5 | 0 | 17 |
| Rider Directory | `/rider-dir` | 4 | 0 | 2 |
| Picker Directory | `/picker-dir` | 4 | 0 | 2 |
| Rider Earnings | `/rider-earn` | 3 | 0 | 1 |
| Picker Earnings | `/picker-earn` | 6 | 0 | 2 |
| Earning Rules | `/earn-rules` | 6 | 0 | 10 |
| Shift Templates | `/shifts` | 3 | 0 | 14 |
| Roster & Assignment | `/roster` | 6 | 0 | 10 |
| Rider Support | `/rider-support` | 4 | 0 | 10 |
| Picker Support | `/picker-support` | 4 | 0 | 10 |
| **Subtotal** | | **50** | **0** | **97** |

### 3.13 Monitoring — 5 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Exception Centre | `/exceptions` | 2 | 1 | 15 |
| Scanner Operations | `/scanner` | 2 | 0 | 0 |
| Product Barcodes | `/barcodes` | 0 | 0 | 4 |
| Alerts | `/notifications` | 4 | 1 | 2 |
| Audit Logs | `/audit` | 2 | 0 | 0 |
| **Subtotal** | | **10** | **2** | **21** |

### 3.14 Analytics — 6 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Overall Report | `/rpt-overall` | 5 | 2 | 4 |
| Sales Report | `/rpt-sales` | 4 | 3 | 4 |
| Operations Report | `/rpt-ops` | 4 | 2 | 4 |
| Employee Report | `/rpt-people` | 4 | 2 | 4 |
| Customer Report | `/rpt-customer` | 5 | 2 | 4 |
| All Reports | `/reports` | 0 | 0 | 40 |
| **Subtotal** | | **22** | **11** | **60** |

### 3.15 System — 2 submodules
| Submodule | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Users | `/users` | 5 | 1 | 19 |
| Roles & Permissions | `/roles` | 5 | 1 | 7 |
| **Subtotal** | | **10** | **2** | **26** |

### 3.16 Detail & hidden pages — 8 pages (not in sidebar)
| Page | Route | Cards | Tables | Actions |
|---|---|---|---|---|
| Customer Detail | `/customers/:customerId` | 6 | 3 | 17 |
| Rider Detail | `/rider-dir/:riderId` | 11 | 11 | 15 |
| Picker Detail | `/picker-dir/:pickerId` | 9 | 2 | 6 |
| Weekly Payout Runs | `/payouts` | 3 | 0 | 2 |
| Barcode Scan Activity | `/scan-history` | 2 | 0 | 0 |
| Account Settings | `/account` | 0 | 0 | 14 |
| Login | `/login` | 0 | 0 | 2 |
| OTP | `/otp` | 0 | 0 | 3 |
| **Subtotal** | | **31** | **16** | **59** |

Not counted separately:
- **Topbar:** 5 actions (menu, search, theme toggle, notifications bell, account menu). They appear on every page.
- **Ops-engine record detail pages:** the 20 Delivery and Container Stall routes each also have a detail page at `/<route>/:recordId`.

\* These pages load their layout config from the backend (`/api/v1/admin/platform-config/workspace.<id>`). Their counts assume that config exists. Without it, the page shows "No data configured for this module yet" (0 cards, 0 tables, 0 actions).

## 4. Excluded (commented out of the app)

| Module | Route |
|---|---|
| Content Pipeline | `/cms` |
| Content Calendar | `/cms-cal` |
| Putaway | `/putaway` |
| Settings | `/settings` |
| Integrations | `/integrations` |
| Consignment Tracking | `/bulk-track` |
