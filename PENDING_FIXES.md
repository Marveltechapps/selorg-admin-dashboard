# Admin Dashboard — Pending Fixes

**Date:** 2026-09-18 (Updated after fix sprint)
**For:** Dev team

---

## Status Legend

- **DONE** — Fixed in the 2026-09-18 sprint
- **P0** — Broken feature, fix immediately
- **P1** — Feature degraded or backend stub
- **P2** — Minor gap or polish
- **FE** = Frontend only | **BE** = Backend only | **BOTH** = Both sides

---

## ✅ DONE — Fixed This Sprint

### 1. Picker Approve / Reject — `FE`
**File:** `src/services/approvals/approvalService.real.ts`
**Fix:** Now calls `PUT /api/v1/admin/picker/pickers/:id/approve` and `PUT /api/v1/admin/picker/pickers/:id/reject`. Start Review and Request Information use `PATCH /pickers/:id/status`.

### 2. Picker assign reviewer — `FE`
**Fix:** Optimistic local-only for pickers (no backend endpoint). Rider still calls `PATCH /api/v1/admin/riders/:id`.

### 3. Picker Directory field mapping — `FE`
**File:** `src/services/workforce/directoryService.real.ts`
**Fix:** Added full `PickerUser → WorkforcePerson` mapper. `name`, `location`, `contact`, `stats`, `status`, `tab`, `vehicle` all mapped correctly.

### 4. Picker Earnings real service — `BOTH`
**File:** `src/services/workforce/earningsService.real.ts`
**Fix:** Calls `GET /api/v1/admin/picker/earnings?role=picker|rider`. Backend implements `listPickerEarnings` in `admin-picker-ops.controller.ts` querying `PickerWithdrawalRequest`.

### 5. Roster real service — `FE`
**File:** `src/services/workforce/rosterService.real.ts`
**Fix:** Now calls `GET /api/v1/admin/picker/attendance`. Maps `PickerAttendance` → `RosterEntry`.

### 6. Riders Live — Performance, Earnings, Incidents tabs — `FE`
**File:** `src/modules/riders/pages/RidersLivePage.tsx`, `src/modules/riders/hooks/useRidersData.ts`
**Fix:** Added `useRidersPerformance`, `useRidersEarnings`, `useRidersIncidents` hooks. Each tab uses real API data with seed fallback when DB returns empty.

### 7. Picker Support tickets channel filter — `BOTH`
**File (FE):** `src/services/support/supportTicketService.real.ts`
**File (BE):** `src/modules/admin/admin-support.controller.ts`
**Fix:** FE now passes `?channel=rider_app` for picker/rider kind. BE now applies `filter.channel` when the query param is present.

### 8. Backend — listPickerApprovals, listPickers, updatePickerStatus — `BE`
**File:** `src/modules/admin/admin-picker-ops.controller.ts`
**Fix:** All three now query the real `PickerUser` collection. `updatePickerStatus` writes to DB.

### 9. Backend — Approve/Reject endpoints — `BE`
**File:** `src/modules/admin/admin-picker-ops.controller.ts` + `admin.routes.ts`
**Fix:** Added `PUT /picker/pickers/:id/approve` and `PUT /picker/pickers/:id/reject`. Both write to `PickerUser.status`, `approvedAt`, `rejectedReason`.

### 10. Backend — listAttendance — `BE`
**File:** `src/modules/admin/admin-picker-ops.controller.ts`
**Fix:** Now queries `PickerAttendance` collection with date/warehouseKey filters. Populates userId to get picker name.

---

## P1 — Remaining Gaps (Need Backend Completions)

### 11. Rider Directory — two rider data models `BE`
**Problem:** Admin calls `GET /api/v1/admin/riders` which returns `Rider` model (keyed `RIDER-\d+`). Rider app uses `PickerUser` (MongoDB ObjectId). These are different collections.
**Fix Options:**
- Option A: Migrate rider app users to `Rider` model
- Option B: Add `riderAppUserId` cross-reference on `Rider`
- Option C (quickest): Change `GET /admin/riders` to also query `PickerUser` where `workforceRole = 'rider'`

### 12. Picker earnings empty until withdrawals exist `BE`
**Problem:** `listPickerEarnings` queries `PickerWithdrawalRequest`. Returns empty if no picker has requested a withdrawal yet.
**Fix:** Add a wallet earnings aggregate endpoint: `GET /admin/picker/earnings` that aggregates `PickerTransaction` (type=credit) by period instead of withdrawal requests. This provides richer data.

### 13. Roster empty until attendance records exist `BE`
**Problem:** `listAttendance` queries `PickerAttendance`. These records are only created when pickers punch in via the app. If picker app attendance punch-in is broken (it is — wrong field names on `body.location`), no records exist.
**Fix (BE):** Fix `POST /picker/attendance/punch-in` to accept flat `{ latitude, longitude }` body (see picker app PENDING_FIXES).

### 14. Rider performance data needs real delivery completion flow `BE`
**Problem:** Performance tab calls `GET /admin/picker/pickers?role=rider` and uses `totalTrips`/`onTimeDeliveries` from `PickerUser`. These fields are only set if the delivery completion flow updates them.
**Fix (BE):** On successful delivery completion (rack scan or shared order complete), increment `totalTrips` and `onTimeDeliveries`/`lateDeliveries` on `PickerUser`.

### 15. Live GPS — rider position model mismatch `FE+BE`
**File:** `src/modules/riders/hooks/useLiveRiderPositions.ts`
**Problem:** GPS socket uses `Rider` model ID; directory uses `PickerUser` ID. Positions won't correlate to directory entries until the model is unified.
**Fix:** Coordinate with rider identity model unification (#11 above).

---

## P2 — Minor Gaps and Polish

### 16. Payouts page — withdrawal response shape `FE`
**File:** `src/services/workforce/payoutsService.real.ts`
**Verify:** `PUT /withdrawals/:id/process` response shape matches what `PayoutsPage` expects.

### 17. Picker assign reviewer — build BE endpoint `BE`
**Current:** Frontend does optimistic local-only for reviewer assignment on pickers.
**Fix:** Add `PATCH /api/v1/admin/picker/pickers/:id` that updates a `reviewerName` field on `PickerUser`.

### 18. Dashboard hourly chart empty `BE`
**Problem:** `dashboardService.real.ts` has `hourly: []` placeholder because `/analytics/realtime` doesn't return hourly breakdown.
**Fix:** Add hourly order counts to the analytics/realtime response.

---

## Quick Reference — File Locations

| Fix # | File to change |
|---|---|
| 11 | `selorg-service/src/modules/admin/rider-master-data.controller.ts` (BE) |
| 12 | `selorg-service/src/modules/admin/admin-picker-ops.controller.ts` (BE) |
| 13 | `selorg-service/src/modules/picker/picker.controller.ts` (BE) |
| 14 | `selorg-service/src/modules/picker/picker.controller.ts` / order complete handler (BE) |
| 15 | Both FE hooks + BE socket emission |
| 16 | `src/services/workforce/payoutsService.real.ts` (FE) |
| 17 | `admin.routes.ts` + `admin-picker-ops.controller.ts` (BE) |

---

*Full functionality report → see `FUNCTIONALITY_REPORT.md`*
