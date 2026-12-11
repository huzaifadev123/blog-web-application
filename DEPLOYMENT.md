# Deployment guide

The application has separate frontend and backend builds. Deploy the backend
and frontend from separate working directories, and use a dedicated production
MongoDB database. Do not copy the local `backend/.env` file to a host or commit
credentials to Git.

## Required configuration

Set these variables in the backend host's secret/environment settings:

| Variable | Required | Notes |
|---|---|---|
| `NODE_ENV` | Yes | Set to `production`. |
| `PORT` | Host-provided | The port the backend listens on. |
| `MONGO_URI` | Yes | Production MongoDB connection string; use a least-privilege database user. |
| `JWT_ACCESS_SECRET` | Yes | High-entropy secret used to sign access and refresh tokens. `JWT_SECRET` is a legacy fallback; prefer `JWT_ACCESS_SECRET`. |
| `CORS_ORIGIN` | Yes | Comma-separated exact frontend origins, e.g. `https://blog.example.com`. Do not use `*` with credentials. |
| `SMTP_HOST` | Yes for password reset | SMTP server hostname. |
| `SMTP_PORT` | No | Defaults to `587`; port `465` uses TLS. |
| `SMTP_USER` / `SMTP_PASSWORD` | Pair, when required by SMTP | Both must be set or both omitted for an unauthenticated relay. |
| `SMTP_FROM` | Yes for password reset | Verified sender address. |

Optional authentication settings are `JWT_ACCESS_EXPIRES` (defaults to `15m`),
`JWT_REFRESH_EXPIRES_DAYS` (defaults to `7`), `LOGIN_MAX_ATTEMPTS` (defaults
to `5`), and `LOGIN_LOCKOUT_MINUTES` (defaults to `15`). Authentication and
password-reset rate limits currently use process memory; configure a shared
rate-limit store before running multiple backend instances.

For local development, the `npm run dev` scripts set `NODE_ENV=development`
and `DEV_PASSWORD_RESET_OTP=000000`, so password resets use the fixed code
without requiring SMTP. When starting the backend another way, set both
variables explicitly. Production startup does not set this option; never set
`NODE_ENV=development` in production.

Set `VITE_API_URL` in the frontend build environment to the backend API base
URL, including `/api` (for example, `https://api.example.com/api`). If omitted,
the production build uses the same-origin `/api` path and requires a reverse
proxy to the backend.

## Database

1. Provision a separate production MongoDB database and a restricted database
   user.
2. Allow network access only from the backend host where the provider supports
   IP allowlisting.
3. Store the connection string as `MONGO_URI`; never include it in frontend
   variables.
4. Configure and test automated backups before accepting production content.
   The application does not implement backup/restore operations.

## Backend deployment

Use Node.js 22.12 or newer (Node.js 24 was used for local verification).
Configure the backend host's working directory as `backend/`, then run:

```sh
npm ci --omit=dev
npm start
```

The host must inject the environment variables above and route the public API
to this service. Verify `GET /health` after startup. The health endpoint is a
basic process check and does not currently verify ongoing database readiness.

## Frontend deployment

From `frontend/`, configure `VITE_API_URL`, then build:

```sh
npm ci
npm run build
```

Publish `frontend/dist/` with an HTTPS static host. Configure SPA fallback
routing so paths such as `/blog/:id` serve `index.html`. If the frontend and
backend use different origins, add the exact frontend origin to `CORS_ORIGIN`.
The backend currently has a permissive CORS default, so production must set
`CORS_ORIGIN` explicitly.

## Domain and post-deployment checks

1. Point the frontend and API DNS records at their respective hosts and enable
   HTTPS on both.
2. Confirm the API's configured CORS origin exactly matches the frontend
   origin, including scheme and hostname.
3. Check `GET /health`, then exercise registration, login, refresh, logout,
   blog reads/writes, and password reset with a disposable staging account.
4. Confirm reset email delivery, expired/invalid OTP rejection, rate limiting,
   and access from an untrusted origin.
5. Verify the frontend has no localhost API URL in its production build and
   that the host provides SPA route fallback.

Do not run acceptance tests against production user data. The repository does
not include an isolated integration-test database or deployment credentials,
so hosting, database connectivity, email delivery, and post-deployment checks
must be completed in a staging environment.
