# Self-hosted Supabase for the LIMS

Written Dec 2, 2026. This folder runs Supabase on your own machine or server, in Docker, in place of the Supabase Cloud project `sgsi-lims`. Use it to test the self-hosted option for production (Stack record open point 2, Phase 6 decision P6-6) or to work without the cloud.

**The app's code doesn't change.** The web app never talks to Supabase. The API reaches it through four settings in `.env`: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` and `DATABASE_URL`. Switching between cloud and self-hosted is a matter of which `.env` is in place.

## What is in this folder

| File | What it is |
| --- | --- |
| `docker-compose.yml` | The official Supabase self-hosting file, **unchanged**: github.com/supabase/supabase, folder `docker`, commit `6482c70` (Dec 1, 2026). The image versions are pinned in it |
| `volumes/` | The official files the stack mounts: database init SQL, the Envoy gateway config, the pooler config. Also unchanged. `volumes/db/data` (the database) and `volumes/storage` (the files) are created on the first start and are not tracked by git |
| `.env.example` | The official settings template. `setup.mjs` makes `.env` from it |
| `docker-compose.lims.yml` | **Our changes** on top of the official file (below) |
| `setup.mjs` | Writes the secrets: `infra/supabase/.env` for the stack and `.env.selfhost` for the app |
| `migrate.mjs` | Applies `platform.sql`, then `supabase/migrations` in order, and records each one |
| `platform.sql` | What the cloud project adds by itself and self-hosted does not: automatic RLS on new tables |
| `switch-env.mjs` | Swaps the repo's `.env` between cloud and self-hosted |

### Our changes (`docker-compose.lims.yml`)

- **Only what the LIMS uses starts:** the database, Auth, Storage, PostgREST, the pooler (Supavisor) and the gateway (Envoy). Realtime, Edge Functions and the image resizer (imgproxy) are not used by the app. They sit behind the `extras` profile and don't start. Studio, the table browser, and its helper `meta` start only with the `studio` profile.
- **Mail goes to Mailpit**, a mail catcher. Every email Auth sends (password reset) shows at http://localhost:8025 instead of being delivered.
- **Email links last 24 hours** (`GOTRUE_MAILER_OTP_EXP=86400`), the most Supabase allows (Phase 5 s14).

### Settings `setup.mjs` writes

Fresh random secrets for every value the official `utils/generate-keys.sh` makes: database password, JWT secret, the anon and service_role keys signed with it, dashboard password and the internal keys. The LIMS settings match the cloud project:
- Accounts are made by invite only (`DISABLE_SIGNUP=true`).
- Email and password sign-in only; phone sign-in is off.
- The site URL and redirect URLs are the web app's address (`WEB_ORIGIN`, default http://localhost:5173).
- The pooler tenant is `sgsi-lims`.

The app gets the legacy keys: `anon` as `SUPABASE_PUBLISHABLE_KEY` and `service_role` as `SUPABASE_SECRET_KEY`. The cloud's `sb_publishable_` and `sb_secret_` keys need extra key setup on self-hosted, and the API works with either kind.

## Run it

Needs Docker Desktop (or Docker Engine) with about 1 GB of memory free for the stack, plus Node 22 and pnpm. All commands run from the repo root.

1. `pnpm selfhost:setup`
   - Writes `infra/supabase/.env` and `.env.selfhost`.
   - The first time, it also saves your current `.env` as `.env.cloud`.
2. `pnpm selfhost up -d`
   - Starts the stack. The first start downloads the images and sets up the database, which takes a few minutes.
   - If it stops with "container supabase-db is unhealthy", the database was still setting itself up. Run the same command again.
3. `pnpm selfhost:migrate`
   - Waits until Auth and Storage are healthy, then applies the migrations. Safe to run again; it only applies new files.
4. `pnpm env:selfhost`
   - Points `.env` at the stack.
5. Seed the demo data, in this order:
   ```
   pnpm seed:demo
   pnpm seed:master
   pnpm seed:orders
   pnpm seed:batches
   pnpm seed:reports
   pnpm --filter @sgsi/api seed:work
   pnpm --filter @sgsi/api seed:search
   pnpm --filter @sgsi/api seed:quality
   ```
   - `seed:reports` makes report PDFs, so Gotenberg must be running. It is not part of this stack; with `--restart unless-stopped` (see `.env.example`) it starts with Docker, otherwise `docker start sgsi-gotenberg`.
   - Check that `seed:demo` lists all ten accounts. On the first run on Dec 2, 2026, three accounts were missing; running it again added them (it is safe to repeat).
6. `pnpm dev`, then sign in at http://localhost:5173 with a demo account and `DEMO_PASSWORD`.

Go back to the cloud with `pnpm env:cloud`, and restart `pnpm dev` after every switch. `pnpm env:status` says which one `.env` points at. Switching never changes either database. It only chooses which one the app, the seeds and the tests talk to.

### Everyday commands

| Command | What it does |
| --- | --- |
| `pnpm selfhost ps` | Lists the containers and their health |
| `pnpm selfhost logs -f auth` | Follows one service's log (`db`, `auth`, `storage`, `api-gw`, `supavisor`, `mail`) |
| `pnpm selfhost --profile studio up -d` | Adds Studio, at http://localhost:8000. Sign in with `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD` from `infra/supabase/.env` |
| `pnpm selfhost stop` / `pnpm selfhost start` | Stops and starts the stack. The data stays |
| `pnpm selfhost down` | Removes the containers. The data stays in `volumes/` |
| Start over | `pnpm selfhost down`, delete `infra/supabase/volumes/db/data` and `infra/supabase/volumes/storage`, then `pnpm selfhost:setup --force` and the steps above |

### Addresses

| What | Where |
| --- | --- |
| Supabase API (Auth, Storage, Studio) | http://localhost:8000 |
| Database through the pooler | `localhost:6543` (transaction mode, what the API uses) and `localhost:5432` (session mode, for tools). The user is `postgres.sgsi-lims` |
| Mailpit | http://localhost:8025 |

## Checked on Dec 2, 2026

- **The schema matches the cloud project.** After the 20 migrations and `platform.sql`, every table and column, index, policy, trigger, enum, function and storage bucket in the public schema hashed the same as on `sgsi-lims`. Two notes:
  - The cloud copies of three functions differ only by Windows line endings.
  - The cloud records 8 of the 20 migrations. The other 12 were run there by hand, and their result is the same.
- **Memory:** the seven containers used about 630 MB together after start, on Docker with 2.8 GB.
- **Seeds:** all eight ran. They made accounts, master data with 85 drill-hole CoA files in Storage, job orders, batches, signed certificate PDFs, work in progress, saved searches and RD values.
- **Browser tests:** 251 of the suite's tests passed on the first full run. The failures were two app bugs that also affect the cloud, both now fixed:
  - A seed script switched off the audit log on a pooled connection.
  - The invite session died once the password was set.

  The rest were test assumptions: cloud-specific sample numbers, an `https`-only check, and the sign-in rate limit. Details are in `.context/docs/Project/Self_Hosted_Supabase.md` section 5.

## Before using it for production

This folder is a test setup. For production on a server, also do these:

1. **A real domain with TLS.**
   - Put Caddy in front, as the app's own deployment does (Stack record S-19).
   - Set `SUPABASE_PUBLIC_URL`, `API_EXTERNAL_URL`, `SITE_URL` and `ADDITIONAL_REDIRECT_URLS` to that domain.
2. **Real mail.** Point `SMTP_*` at the lab's mail service and drop Mailpit (Phase 6 s5.3).
3. **Close the ports.**
   - Only the gateway (through Caddy) should be reachable from outside.
   - The database ports 5432 and 6543 stay inside the server.
   - Studio stays off, or sits behind the VPN.
4. **Backups are yours.** Self-hosted has no automatic backups. You need two things every night, kept off the server (Phase 6 s5.4):
   - A `pg_dump` of the database.
   - A copy of `volumes/storage`.
5. **Updates are yours.**
   - Watch the Supabase self-hosting changelog (`CHANGELOG.md` in the official folder).
   - Update the pinned images on a test copy first, then on production.
6. **Keys.** Run `setup.mjs` on the server so production gets its own secrets, and never reuse the ones from a laptop.
