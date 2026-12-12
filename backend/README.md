# Backend

This package contains the portfolio API and database layer.

## Structure
- `src/api` - Express routes
- `src/services` - application logic
- `src/repositories` - data access
- `src/db` - Prisma client
- `prisma/schema.prisma` - database schema

## Scripts
- `npm run dev` - start the API in watch mode
- `npm run build` - compile TypeScript
- `npm run db:generate` - generate Prisma client
- `npm run db:migrate` - run Prisma migrations
- `npm run db:seed` - seed mock portfolio data

## Environment
Copy `.env.example` to `.env` and set `DATABASE_URL`, `DIRECT_URL`, `PORT`, and `CORS_ORIGIN`.

## Contact email notifications

Contact submissions are saved in `ContactMessage` first, then an owner notification is sent through Resend. The notification contains the name, email, topic, message, and saved message ID. Its Reply-To is the visitor's email; the sender and recipient are server-controlled.

Set these in `backend/.env` for local use and in the Render backend's Environment settings for production (never Vite/frontend variables):

```dotenv
RESEND_API_KEY=your-resend-api-key
CONTACT_EMAIL_FROM=notifications@your-verified-domain.com
CONTACT_EMAIL_TO=yemyatmin192@gmail.com
```

Create the key at https://resend.com/api-keys and verify your sender domain at https://resend.com/domains. `CONTACT_EMAIL_FROM` must be a bare email address authorized by Resend. For initial testing only, `onboarding@resend.dev` can send to the email associated with your Resend account; use that same address as `CONTACT_EMAIL_TO`. For production, configure a verified domain sender. Keep the API key private.

Deploy the backend after setting the variables. Submit one message and confirm it exists in Supabase and arrives in the owner inbox; check Reply directs to the visitor. A provider acceptance log does not establish inbox delivery.

Missing configuration, a provider rejection, or an eight-second timeout does not undo the saved message or return a submission failure. Render logs include the message ID and delivery outcome, without content, credentials, or addresses. Notifications have no durable retry queue; check `ContactMessage` if delivery fails. The public endpoint still returns `201` for a saved message.

Verification: `npm test` uses mocked database operations and sends no real mail. To test the HTTP dependency, from the repository root start `postman simulation run postman/simulations/contact-email.sim.yaml --port 4018 --no-history --output ndjson`; from `backend`, set `CONTACT_SIMULATION_URL=http://localhost:4018/resend` for the test process and run `npm test`. The generated contract subset is `postman/resend.openapi.yaml`.

## Admin authentication and rollout

### Forgot password

The login page includes **Forgot password?**. Enter the admin's login email (`yemyatmin192@gmail.com` after the owner's requested account update). The backend accepts recovery only when this matches both an existing admin and the configured owner recovery email.

- `ADMIN_RECOVERY_EMAIL`: owner recovery address; defaults to `CONTACT_EMAIL_TO`. Must match the admin login email. Never derived from a submitted recipient or public profile.
- `ADMIN_RESET_ORIGIN`: trusted frontend origin for links; defaults to `https://yemyatmin.vercel.app`. For local testing set `http://localhost:5173`; HTTP is permitted only for localhost outside production.
- Reuses `RESEND_API_KEY` and `CONTACT_EMAIL_FROM`. Deployment needs both frontend and backend updates.
- Links expire in 15 minutes, are scoped to password recovery, and are signed using a key derived from the current password hash and JWT secret. Updating the hash invalidates all outstanding links and existing login sessions. An atomic compare-and-set prevents concurrent reuse. No schema migration is needed.
- The browser reads the token from the URL fragment and removes it from the address bar. New passwords are 12–256 characters and require confirmation. Requesting a link never changes a password, and unknown accounts receive the same generic response. Recovery endpoints share a five-request/15-minute per-IP limit. Do not log reset tokens or request bodies.
- After saving a new password, sign in normally. Existing offline `admin:set-password` remains a recovery option. No reset is performed automatically during deployment.

`JWT_SECRET` is required and must contain at least 32 random characters. Generate a fresh secret in a password manager and set it in the backend environment before starting the new server. There is no default JWT secret. The new issuer/audience checks invalidate old sessions.

Only existing users with the `admin` role and a salted scrypt password hash can log in. Login never creates accounts, promotes roles, resets passwords, or accepts legacy plaintext passwords. Content seeding no longer creates or resets an admin account.

Before deploying these changes, explicitly approve updating the existing admin password, then run `npm run admin:check` to check credential readiness without printing stored values. Set a new password of 12–256 characters for the existing admin through this PowerShell flow from `backend` (the password is entered privately, never as a shell argument):

```powershell
$env:ADMIN_EMAIL = Read-Host 'Existing admin email'
$adminSecurePassword = Read-Host 'New admin password' -AsSecureString
try {
  $env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $adminSecurePassword).Password
  npm run admin:set-password
} finally {
  Remove-Item Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
  Remove-Item Env:ADMIN_EMAIL -ErrorAction SilentlyContinue
  $adminSecurePassword.Dispose()
}
```

This command updates only the password of one existing admin. It does not create users or change portfolio data or the database schema. Do not run the content seed, database migration, or schema push for this rollout. Deploy the backend after the password and environment setup; then verify login and protected routes. Changing the password, removing the account, or removing its admin role invalidates its sessions.

The login endpoint allows five attempts per client IP per 15 minutes and returns HTTP 429 after that. Reverse-proxy deployments must configure trusted proxy hops explicitly for their infrastructure before relying on per-client limits; do not blindly trust forwarded IP headers. Without that configuration, users behind the same proxy share a limit.

Run `npm test` for authentication regression coverage. Tests mock database calls and do not modify Supabase.
