# Humayun Kabir Campaign Platform — Supabase Setup, Security & Deployment Guide

This guide covers environment configuration, Supabase PostgreSQL migrations, initial `SUPER_ADMIN` provisioning, and production deployment for the Bonpara Pourashava Campaign Website and Enterprise Admin Panel.

---

## 1. Environment Variables

Copy `.env.example` to `.env` (never commit `.env` to Git):

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | Supabase PostgreSQL **Transaction Pooler** URI (port `6543` with `?pgbouncer=true`) |
| `DIRECT_URL` | Yes | Supabase PostgreSQL **Direct / Session** URI (port `5432`) used by Prisma CLI migrations |
| `NEXT_PUBLIC_APP_URL` | Yes | Public canonical URL (e.g. `http://localhost:3000` or `https://bonparapouroshava.com`), used for CSRF origin verification |
| `SESSION_COOKIE_NAME` | No | Session cookie name (default: `bonpara_admin_session`) |
| `SESSION_TTL_HOURS` | No | Admin session expiry in hours (default: `24`) |
| `STORAGE_PROVIDER` | No | `local` (writes to `public/uploads`) or `s3` (production object storage) |
| `LOCAL_UPLOAD_DIR` | No | Directory for local media uploads (default: `public/uploads`) |
| `MAX_UPLOAD_SIZE_MB` | No | Maximum uploaded image file size in MB (default: `5`) |
| `FEEDBACK_RETENTION_DAYS` | No | Default civic feedback retention window in days (default: `180`) |
| `IP_HASH_SALT` | Yes | Random 32-byte hex secret used to hash citizen IPs for privacy-preserving abuse protection |

Generate a cryptographically random `IP_HASH_SALT`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 2. Supabase PostgreSQL Setup & Migrations

1. Create a project in [Supabase](https://supabase.com/).
2. Open **Connect** (or **Project Settings → Database → Connection string → URI**).
3. Put the **Transaction Pooler** URI (`port 6543`, `?pgbouncer=true`) into `DATABASE_URL` and the **Session Pooler / Direct** URI (`port 5432`) into `DIRECT_URL` in `.env`.
4. Apply the versioned Prisma migration (`prisma/migrations/20261208000000_init/migration.sql`):
   ```bash
   npm run db:generate
   npm run db:deploy
   ```
5. Seed initial RBAC roles/permissions, existing Bengali campaign content, development priorities, activities, media records, Wards 01–09, and default system settings:
   ```bash
   npm run db:seed
   ```

---

## 3. Secure Initial Administrator Creation

Administrator passwords are **never** hardcoded in source code or seed scripts. Provision your first `SUPER_ADMIN` securely via the CLI script:

```bash
npm run admin:create -- --email admin@bonparapouroshava.com --name "Campaign Administrator" --password "YourStrongPassword123"
```

Or using environment variables (recommended in CI/CD or shells with command history):
```bash
ADMIN_EMAIL="admin@bonparapouroshava.com" \
ADMIN_NAME="Campaign Administrator" \
ADMIN_PASSWORD="YourStrongPassword123" \
npm run admin:create
```

Password requirements: minimum 10 characters, uppercase, lowercase, and a number. Passwords are hashed using native **Argon2id** (`crypto.argon2` with `scrypt` fallback).

Sign in at: **`/admin/login`**

---

## 4. Role-Based Access Control (RBAC)

Four initial roles are seeded and enforced at the backend API level on every request:

- **`SUPER_ADMIN`**: Full access including user accounts, custom roles/permissions, audit logs, and system settings.
- **`ADMIN`**: Full operational access across candidate profile, page content, priorities, activities, gallery, feedback, wards, contact, media, and notifications.
- **`CONTENT_MANAGER`**: Manage pages, candidate profile, priorities, activities, gallery, contact info, and media library.
- **`FEEDBACK_MANAGER`**: Review, triage, add internal notes, and export civic feedback submissions; no access to unrelated admin modules.

---

## 5. Security Architecture Highlights

- **Session Security**: Cryptographically random 256-bit tokens stored as `SHA-256` digests in PostgreSQL `Session`; delivered via `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies with automatic expiration and instant server-side revocation on logout or account deactivation.
- **Route & API Guards**: `middleware.ts` protects `/admin/*`; `app/admin/layout.tsx` validates DB sessions server-side; every `/api/admin/*` route enforces `requireApiAuth(req, 'module:action')` + same-origin CSRF verification.
- **Rate Limiting**: Sliding-window throttling on `POST /api/auth/login` and `POST /api/public/feedback`.
- **Upload Safety**: Magic-byte signature verification (JPEG, PNG, WebP, GIF) + file size limit enforcement + reference-usage checks before deleting media.
- **Civic Privacy**: Public APIs (`/api/public/site`) strictly return published content and never expose `CivicFeedback` or private PII. CSV exports escape spreadsheet formulas and exclude citizen contact PII by default.
- **Immutable Audit Logs**: `AuditLog` entries are append-only with no update/delete API endpoints.

---

## 6. Production Deployment Checklist

1. Set `NODE_ENV=production`, `NEXT_PUBLIC_APP_URL=https://your-domain.com`, a unique `IP_HASH_SALT`, and your Supabase `DATABASE_URL` + `DIRECT_URL`.
2. Run `npm run db:deploy` during the release phase before starting the Next.js server.
3. Run `npm run build` and `npm run start` (or deploy directly to Vercel / Node host).
4. For multi-instance / serverless deployments (such as Vercel), configure S3-compatible object storage (e.g., Supabase Storage S3 endpoint or Cloudflare R2) for persistent media uploads.
5. Verify security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) and HTTPS enforcement.
