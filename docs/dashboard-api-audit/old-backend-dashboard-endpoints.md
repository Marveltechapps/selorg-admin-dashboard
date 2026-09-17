# Old Backend — Dashboard-related endpoints

## Live Dashboard usage

**None.** Dashboard does not call Old Backend; New Backend does not proxy to it for these APIs.

| Metric | Count |
| --- | ---: |
| Dashboard → Old Backend call sites | **0** |
| Dashboard → New → Old hops | **0** |
| Dashboard unique APIs (reference parity) | **108** |
| Exact / near-exact Old Backend paths | **~70** |
| Path / prefix mismatches | **~25** |
| Missing / unclear Old equivalents | **~13** |

**Full totals + unused list:** [old-backend-dashboard-api-totals.md](./old-backend-dashboard-api-totals.md)  
**Unused call list:** [dashboard-unused-api-call-list.md](./dashboard-unused-api-call-list.md)

## Related legacy surface (reference only)

Old Backend modules that historically cover the same domains Dashboard uses:

| Domain | Old Backend area | Relation to Dashboard |
| --- | --- | --- |
| Admin auth/users/roles | `src/admin` | Parity for DASH-API-001, 092–097 |
| Admin orders/customers/support | `src/admin` | Customers/support exact; **orders under `/admin/orders` missing** |
| Products / CMS / categories / coupons | `src/customer-backend` admin routes | Catalog/CMS/categories (products path differs) |
| Darkstore | `src/darkstore` | Packing, HSD, inventory, reports |
| Warehouse | `src/warehouse` | GRN, transfers, staff shifts, zones |
| Finance | `src/finance` | Earnings, payouts, slabs — mount `/api/v1/finance` not `/admin/finance` |
| Rider dispatch/fleet | `src/rider` | Live riders map |
| Vendor | `src/vendor` | Vendor list/stage — mount `/api/v1/vendor` not `/admin/vendor` |

## Migration status

For Dashboard: **already migrated at the HTTP boundary** to New Backend. Remaining work is gap-fill (missing routes) and contract verification, not re-pointing the frontend base URL.
