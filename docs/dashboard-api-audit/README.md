# Selorg Dashboard — API Contract & Migration Audit

**Scope:** Dashboard frontend only (`selorgdashboard`).

| Repository | Role | Path |
| --- | --- | --- |
| Frontend | Source of truth | `C:/js/selorgdashboard` |
| New Backend | Target API | `selorg-service-development` (port **3333**) |
| Old Backend | Legacy reference | `selorg-backend-v1.2` |

## Key finding

`selorgdashboard` is configured to call **only** the New Backend via `VITE_API_URL` / `VITE_API_BASE_URL` (default `http://localhost:3333`).

No Dashboard → Old Backend direct HTTP base URL was found.

No New Backend → Old Backend HTTP proxy/client was found; New Backend appears to be a **native port** of legacy functionality (MongoDB + Express), not a BFF over Old Backend.

## Counts (Dashboard-specific)

| Metric | Count |
| --- | ---: |
| Dashboard API call sites | 136 |
| Dashboard unique APIs | 108 |
| Dashboard → New Backend | 104 |
| Dashboard → Old Backend (live) | 0 |
| Dashboard → New → Old (live) | 0 |
| Old Backend dashboard-related (reference parity) | 108 APIs / ~70 exact · ~25 mismatch · ~13 missing |
| Missing in New Backend (`NEW API REQUIRED`) | 2 |
| Needs verification (incl. stubs / method mismatch) | 4+ |
| Unused Dashboard API call sites (service methods) | 3 |
| Unused unique endpoints (UI never hits) | 1 |

## Post-audit corrections (from full repo pass)

1. **DASH-API-065** `POST /api/v1/admin/picker/approvals/:id/decision` — route **missing** in New Backend (only `GET /approvals` stub exists) → **NEW API REQUIRED**.
2. **DASH-API-008** reassign-picker — confirmed **missing**.
3. Several `/admin/riders` and `/admin/picker/*` handlers are **stubs** (empty/`ack` responses) — live rider data is under `/api/v1/rider/*`.
4. Frontend unused: `orderService.get`, `useUpdateProduct`, `useDeleteProduct` (see unused doc).
5. Old Backend (if targeted) has **path mismatches** (`/admin/finance` vs `/finance`, `/admin/vendor` vs `/vendor`, products under `/customer/admin/products`) — not live for Dashboard because FE already uses New Backend paths.

## Documents

| File | Purpose |
| --- | --- |
| [dashboard-api-inventory.md](./dashboard-api-inventory.md) | Full inventory |
| [dashboard-to-new-backend.md](./dashboard-to-new-backend.md) | Mapping to New Backend |
| [dashboard-to-old-backend.md](./dashboard-to-old-backend.md) | Old Backend relevance |
| [new-backend-dashboard-endpoints.md](./new-backend-dashboard-endpoints.md) | New Backend endpoints used by Dashboard |
| [old-backend-dashboard-endpoints.md](./old-backend-dashboard-endpoints.md) | Old Backend endpoints related to Dashboard |
| [old-backend-dashboard-api-totals.md](./old-backend-dashboard-api-totals.md) | **Old Backend Dashboard totals** + unused call list |
| [dashboard-unused-api-call-list.md](./dashboard-unused-api-call-list.md) | **Unused API call list** (dedicated) |
| [dashboard-api-contract.md](./dashboard-api-contract.md) | Per-API contracts |
| [dashboard-migration-plan.md](./dashboard-migration-plan.md) | Migration plan |
| [dashboard-unused-apis.md](./dashboard-unused-apis.md) | Unused APIs (summary) |
| [dashboard-api-summary.md](./dashboard-api-summary.md) | Summary tables |
| [contracts/](./contracts/) | Per-repo contracts + matrix |

## Target architecture

```
selorgdashboard
      |
      v
selorg-service-development
      |
      +---- Database
      |
      +---- External Services
      |
      +---- Old Backend (none currently required for Dashboard)
```

Generated: 2026-09-10
