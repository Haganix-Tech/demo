# GAJANANA admin and customer login

## Customer sign-in
- Add a branded `/auth` page with **Continue with Google** and Indian mobile-number OTP sign-in.
- Verify the six-digit SMS code, handle expired/incorrect codes, resend, and return customers to their intended page.
- Create a customer profile automatically on first sign-in; signed-in customers can save their name and sign out from `/account`.
- Mobile OTP requires an SMS provider in Lovable Cloud Auth settings; the interface will report setup/delivery errors honestly rather than simulate a code.

## Admin sign-in
- Add `/admin/login` with email and password only; no public admin registration.
- Protect `/admin` with both authentication and a server-side `admin` role check. Non-admins receive an access-denied page.
- Assign the first admin only after the owner supplies the admin Gmail and that account exists.

## Account and session behavior
- Create `profiles` with owner-only read/update policies and automatic customer-role assignment.
- Keep the existing catalogue, cart, wishlist, Shopify products, and checkout behavior unchanged.
- Refresh the UI after sign-in/sign-out and clear protected cached data on sign-out.

## Verification
- Test phone formatting, safe redirects, route protection, and profile access rules.
- Check customer/admin pages on mobile and desktop, including Google button branding and OTP interactions.
- Confirm the preview build and existing tests pass; live SMS delivery remains dependent on SMS-provider configuration.

## Technical details
- Lovable Cloud Auth: Google, email/password for admins, and native phone OTP.
- TanStack protected routes plus `requireSupabaseAuth` server functions; roles remain in `user_roles` and are never trusted from browser storage.
- Every account page gets unique metadata; no generated files are edited manually.
