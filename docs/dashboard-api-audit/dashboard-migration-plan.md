# Dashboard Migration Plan

## Already on New Backend

104 unique APIs confirmed active on New Backend — **no base-URL migration required**.

Action: keep `VITE_API_URL` on New Backend; validate response shapes; replace stubbed admin rider/picker ops with real implementations.

## Old Backend → New Backend (frontend retarget)

**None.** Frontend already targets New Backend.

## New Backend API Required

| API ID | Current | Proposed | Priority |
| --- | --- | --- | --- |
| DASH-API-008 | `POST /api/v1/admin/orders/:id/reassign-picker` | Implement in New Backend admin orders (or retarget Dashboard to `PATCH /api/v1/darkstore/orders/:orderId/assign`) | **High** |
| DASH-API-065 | `POST /api/v1/admin/picker/approvals/:id/decision` | Implement decision handler (route missing; `GET /approvals` is stub-only) | **High** |

### DASH-API-008 detail

```text
Dashboard Requirement: Reassign picker on picking queue order
Current Old Backend API: No matching /admin/orders/:id/reassign-picker found
New Backend API Required: YES
HTTP Method: POST
Proposed Endpoint: /api/v1/admin/orders/:id/reassign-picker
  (alt: reuse PATCH /api/v1/darkstore/orders/:orderId/assign)
Request: { picker }
Response: updated order — UNKNOWN — REQUIRES VERIFICATION
Reason: Dashboard pickingService calls this path; not implemented in New Backend
Priority: High
```

### DASH-API-065 detail

```text
Dashboard Requirement: Approve/reject picker onboarding application
Current Old Backend API: Approvals via PATCH /admin/pickers/:id (path/shape differ)
New Backend API Required: YES
HTTP Method: POST
Proposed Endpoint: /api/v1/admin/picker/approvals/:id/decision
Request: { decision, note }
Response: UNKNOWN — REQUIRES VERIFICATION
Reason: Dashboard approvalService.decide(picker) posts this path; New Backend has GET /approvals stub only, no decision route
Priority: High
```

## Stubbed New Backend surfaces (implement, not retarget)

These routes exist but return empty/ack stubs — Dashboard calls them:

- `GET/PATCH /api/v1/admin/riders*`
- Much of `/api/v1/admin/picker/*` (list pickers, approvals list, assignment, shift-change)

Prefer `/api/v1/rider/*` for live rider map/fleet (already used by Riders Live).

## New Backend → Old Backend

**None for Dashboard.** No live Old Backend hop to remove.

## Unknown / verify

- DASH-API-044 `POST /api/v1/darkstore/reports/export`: method mismatch risk vs `GET /reports/export`
- DASH-API-066 assign-reviewer patch paths / body support
- DASH-API-017 `GET /api/v1/customer/banners` list vs admin banners mount
- Darkstore reports POST vs GET parity with Old Backend

## Target

```
selorgdashboard → selorg-service-development → Database / External Services
```
