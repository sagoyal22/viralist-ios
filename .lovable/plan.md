
## Goal
Remove influencer approval/verification as a gate entirely. Any signed-up influencer can immediately browse and submit tasks. The only approval that remains is the **task submission** review (admin approves/rejects individual submissions).

---

## What Changes

### 1. `src/pages/TaskSubmission.tsx`
The core blocker. Lines 51–62 check `is_verified` / `verification_status === 'approved'` and redirect unverified users to `/pending-verification`. Remove that entire block. Keep the influencer fetch (we still need influencer data for the submission), but remove the verification gate. If an influencer record doesn't exist, redirect to `/influencer-signup` instead of `/pending-verification`.

### 2. `src/pages/Profile.tsx`
- Lines 283–298: Remove the "Limited Access" yellow warning banner that shows for non-approved users.
- Lines 377–431: Replace the entire "Verification Status" card with a simpler "Account Status" card showing just the submission stats and a "Verified Member" message (or remove the card entirely — recommended: replace with something neutral like account info).
- Remove `handleResubmitVerification` function and its usage since verification resubmission is no longer relevant.

### 3. `src/pages/AuthConfirm.tsx`
Lines 52–58: After an influencer profile is found, currently checks `verification_status` and redirects to `/verification` if not approved. Change this to always redirect to `/businesses` regardless of status.

### 4. `src/pages/PendingVerification.tsx` (keep route, redirect it)
This page still exists but now nobody should land on it. Simplest approach: make it redirect immediately to `/businesses` so any old links or bookmarks don't dead-end.

### 5. `src/pages/Verification.tsx` (keep route, redirect it)
Same as above — make it redirect to `/businesses`.

### 6. `src/components/verification/VerificationStatusCard.tsx` + related components
These are used only by `PendingVerification.tsx`. Since that page now redirects, these components become unused but can be left in place (no harm, no display).

### 7. Admin side — `src/pages/AdminVerification.tsx` and `src/pages/AdminManualVerify.tsx`
These pages still exist and are accessible at `/admin/verification` and `/admin/manual-verify`. **No changes needed to these pages.** The admin can still technically see the queue but since no new users will be blocked there, it will naturally empty out. The routes stay in `App.tsx`. Nothing breaks.

---

## What Does NOT Change
- Task submission approval flow (admin approves/rejects submissions) — untouched
- Admin dashboard, admin submissions page — untouched
- Business side — untouched
- DB schema — no migrations needed
- RLS policies — untouched
- The `create_voucher_on_approval()` trigger — untouched
- All other existing routes — untouched

---

## Summary of File Edits

| File | Change |
|---|---|
| `src/pages/TaskSubmission.tsx` | Remove verification gate (lines ~51–62), redirect to `/businesses` if no profile |
| `src/pages/Profile.tsx` | Remove "Limited Access" banner; replace "Verification Status" card with neutral content |
| `src/pages/AuthConfirm.tsx` | Always redirect influencer to `/businesses` (remove verification status branch) |
| `src/pages/PendingVerification.tsx` | Redirect immediately to `/businesses` |
| `src/pages/Verification.tsx` | Redirect immediately to `/businesses` |

That's 5 files, all frontend-only, no DB or backend changes.
