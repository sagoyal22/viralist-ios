## Multi-Store Support (up to 3 stores per business account)

Existing schema already scopes tasks, QR codes, submissions, vouchers, and analytics per `business_id`, and `businesses.user_id` allows multiple rows per owner. RLS on `businesses` already restricts by `user_id`. So the data model is 95% ready — most of the work is UX/guards.

### 1. Database (migration)
- Add trigger `enforce_business_limit()` on `public.businesses` (BEFORE INSERT): raise if the user already owns 3 non-deleted businesses. Excludes rows where `deleted_at IS NOT NULL`.
- No changes to grants/RLS (existing owner-scoped policies already isolate stores).

### 2. Auth redirect (`src/pages/Auth.tsx`)
- When a business user logs in, fetch **all** their businesses ordered by `created_at ASC`.
- If any exist, redirect to the first (oldest) store's dashboard — same in both the 2FA post-login path and the "already signed in" effect.
- If none exist, keep current signup redirect.

### 3. Business signup (`src/pages/BusinessSignup.tsx`)
- Remove the "already has a business → bounce" guard. Allow submitting a new store as long as the trigger permits (≤3).
- After successful insert, still route to `/business/:id/success`.
- Show friendly error if the DB trigger rejects with the 3-store cap.

### 4. Store switcher UI (new `src/components/dashboard/StoreSwitcher.tsx`)
- Dropdown/popover triggered from the business name in `BusinessDashboard` header.
- Lists all stores for the current `user_id` (name + logo thumbnail), highlights the active one.
- Clicking a store navigates to `/business/<id>/dashboard`.
- Shows an **"Add Store"** entry when count < 3 → routes to `/business-signup`.
- Shows a subtle "3 of 3 stores" note when at the cap.

### 5. Dashboard integration (`src/pages/BusinessDashboard.tsx`)
- Fetch the user's store list in parallel with the business fetch.
- Render `<StoreSwitcher stores={...} activeId={businessId} />` next to the business name in the hero banner.
- Keep existing per-store data fetching unchanged (already scoped by `businessId`).

### 6. Isolation verification
- Confirm `tasks`, `task_submissions`, `qr_codes`, `qr_scans_daily`, `vouchers`, `business_analytics`, `business_staff` all filter by `business_id` in existing queries — no code change needed, just verify during implementation.

### Out of scope
- Migrating existing single-store users (already automatic — their row becomes store #1).
- Team/staff sharing across stores (staff stays per-business as today).
- Renaming URL structure (`/business/:businessId/...` already store-scoped).

### Files touched
- `supabase/migrations/<new>.sql` (trigger)
- `src/pages/Auth.tsx` (2 redirect blocks)
- `src/pages/BusinessSignup.tsx` (drop guard, handle cap error)
- `src/pages/BusinessDashboard.tsx` (mount switcher, fetch stores)
- `src/components/dashboard/StoreSwitcher.tsx` (new)
