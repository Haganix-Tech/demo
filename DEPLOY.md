# Production deployment

## Vercel environment

In the Vercel project, set these four variables for Production (and Preview if used), using values
from the same Supabase project:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

The `VITE_` pair is used by browser authentication. The server-side pair is required by protected
account, checkout, and admin requests. Do not use a Supabase secret/service-role key for either
publishable-key variable. Redeploy after changing environment variables.

## Supabase email verification

1. Apply the SQL migrations in `drizzle/migrations` that are not already applied.
2. In Authentication > URL Configuration, set the Site URL to the live Vercel domain and add
   `https://YOUR_DOMAIN/auth**` and `https://YOUR_DOMAIN/reset-password**` to the redirect URL
   allow list. Add the matching URLs for each Vercel Preview domain you will use; `**` allows
   callback query parameters.
3. In Authentication > Sign In / Providers > Email, keep email signups enabled and turn **Confirm
   email** on. Configure custom SMTP under Authentication > SMTP Settings for reliable delivery to
   customer addresses; Supabase's default mail service is rate-limited and may only deliver to
   project-authorized addresses.
4. Register with a real email address. The customer auth page sends the confirmation link to that
   address; opening it verifies the account and returns to `/auth`. The customer can then sign in
   with the same email and password. If the link expires, use **Resend verification email**.

The confirmation email and password are handled by Supabase Auth; the application does not send or
store passwords in email.

## Admin access

Create an admin user in Supabase Authentication with the owner's real email and a strong,
unique password. After applying the migrations, grant that account the admin role in the Supabase
SQL editor:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('OWNER_EMAIL')
on conflict do nothing;
```

Sign in at `/admin/login` using that approved email and password. `Admin` / `admin123` is only a
local development demo credential; it is not a production admin account.

## Local development

Copy `.env.example` to `.env`, set the four values for your Supabase project, then run:

```sh
npm install
npm run build
npm run dev
```
