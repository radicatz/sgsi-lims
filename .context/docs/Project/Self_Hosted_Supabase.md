# Self-hosted Supabase

Dec 2, 2026 · **Built and tested locally.** Where production runs is still decision P6-6 (`Phase6_Build_Design.md`), waiting for the client (R-11, Stack record open point 2).

Written for: the product owner deciding where production runs, and the developers who will deploy it.

## 1 · The question

The LIMS uses Supabase for three things: Postgres, sign-in (Auth) and file storage. Today it runs on the Supabase Cloud project `sgsi-lims`, free plan, Tokyo. Production needs a paid plan or another home. Three options were compared on Dec 2, 2026:

| | **Supabase Cloud (Pro)** | **Self-hosted Supabase** | **Postgres + Better Auth** |
| --- | --- | --- | --- |
| App code changes | None | **None**: four settings in `.env` (section 2) | Large: replace Supabase Auth and Storage in the API, and rework how row-level security knows the user |
| Sign-in | Supabase Auth | The same Supabase Auth, run by us | Better Auth, a library inside the API; we own the user table and the mail flows |
| Files | Supabase Storage | The same, on the server's disk | We add MinIO or disk storage and signed links |
| Row-level security | Works as is | Works as is | Needs a new way to pass the user to the database |
| Backups | Daily, kept 7 days. Storage files not included | **Ours**: nightly dump and file copy | Ours |
| Updates and security fixes | Supabase | **Ours** | Ours |
| Where the data is | Supabase, region Singapore | The server we choose (VPS or the lab's own) | The server we choose |
| Monthly cost | The Pro plan (from $25 a month, Supabase pricing page; check before quoting), plus the VPS for the app | **The VPS only** | The VPS only |
| Our time | Lowest | Medium: setup once, then backups, updates, restore drills | Highest: auth, files, RLS and the tests redone |

**Recommendation:**
- Keep Cloud Pro as the default, as P6-6 already says.
- If the client wants the data on its own server, or wants no Supabase subscription, use self-hosted Supabase. It is ready (section 4) and needs no app change.
- Treat Postgres + Better Auth as a rewrite, only worth it if Supabase can't be used at all.

## 2 · What changes in the app

Nothing in the code. The web app never talks to Supabase; only the API does, and it reads four settings:

| Setting | Cloud | Self-hosted |
| --- | --- | --- |
| `SUPABASE_URL` | `https://<project>.supabase.co` | The stack's gateway, `http://localhost:8000` locally |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` | The stack's legacy `anon` key |
| `SUPABASE_SECRET_KEY` | `sb_secret_…` | The stack's legacy `service_role` key |
| `DATABASE_URL` | The cloud transaction pooler, port 6543 | The stack's pooler (Supavisor, the same software), port 6543 |

The API's other Supabase features work the same on both, because the self-hosted images are the ones the cloud runs:
- Token check with `getClaims`.
- Invite and reset links with `generateLink` and `resetPasswordForEmail`.
- Storage uploads and signed links.
- Requests run as the signed-in user through `set_config`.

## 3 · Server size: is a Hostinger KVM 2 enough?

**Yes, to start.** It is the minimum comfortable size, not a generous one.

| | Hostinger KVM 2 | Supabase's guidance for self-hosting |
| --- | --- | --- |
| CPU | 2 vCPU (AMD EPYC) | 2 cores minimum, 4+ recommended |
| Memory | 8 GB | 4 GB minimum, 8 GB+ recommended |
| Disk | 100 GB NVMe | 40 GB minimum, 80 GB+ recommended |
| Traffic | 8 TB a month | — |

Sources: Hostinger's VPS page (KVM 2 listed at $8.99 a month on a 24-month term, renewing at $14.99; the Rp150,000 to Rp235,000 range in `Pertanyaan_untuk_Tim_SGSI.md` A2 is the same plan family) and Supabase's "Self-Hosting with Docker" page, both read Dec 2, 2026.

**Measured on Dec 2, 2026:** the trimmed stack in `infra/supabase/` used about **630 MB** after start:
- The seven containers are the database, Auth, Storage, PostgREST, the pooler, the gateway and a mail catcher.
- Realtime, Edge Functions and the image resizer are not used by the LIMS and don't start.

The app's own containers come on top:
- `api` and Caddy are small.
- `gotenberg` runs a headless Chrome and peaks while certificates render.

So 8 GB leaves clear headroom. What to watch:
- **CPU** is half the recommended amount. Several people rendering PDFs or opening a 400-sample batch at once is the case to measure. Phase 6's load test (s4.1) runs on this server before go-live. If memory stays above about 75% or PDFs are slow, resize to KVM 4, which needs no rebuild.
- **Disk:** 100 GB is plenty for the database and files at the volume in P6-9, as long as backups are written **off** the server (P6-7).
- **One box:** everything on one VPS is one point of failure. Hostinger's snapshots help, but the tested restore is what counts.

## 4 · What was built (`infra/supabase/`)

The operating details are in `infra/supabase/README.md`. In short:

- **The official stack, unchanged:** Supabase's own `docker-compose.yml` and its config files (github.com/supabase/supabase, `docker/`, commit `6482c70`, Dec 1, 2026), with pinned image versions.
- **Our changes, in `docker-compose.lims.yml`:**
  - Only the services the LIMS uses start. Studio starts on request.
  - Mail goes to Mailpit for testing.
  - Email links last 24 hours.
- **`setup.mjs`:** makes fresh secrets and keys. It writes the stack's settings and `.env.selfhost` for the app, with the cloud project's Auth setup: invite only, email and password, the web app as the redirect target.
- **`migrate.mjs`:** applies `platform.sql`, then the 20 files in `supabase/migrations`, each once, recorded in `supabase_migrations.schema_migrations` as the CLI does.
- **`platform.sql`:** the cloud project's automatic RLS on new tables (`rls_auto_enable`, event trigger `ensure_rls`). It is a cloud project setting, not in our migrations, so self-hosted needs it added.
- **Switching:** `pnpm env:selfhost` and `pnpm env:cloud` swap the repo's `.env`. Your cloud settings stay in `.env.cloud`.

## 5 · Test results (Dec 2, 2026, on the development laptop: Docker with 2.8 GB and 4 CPUs)

| Check | Result |
| --- | --- |
| Stack starts | All seven containers healthy. On the very first start the database took longer than Compose waits; a second `up` started the rest |
| Migrations | All 20 applied without an error |
| Schema against the cloud project | **Identical.** Hashes of every table, column, index, policy, trigger, enum, function and storage bucket in the public schema matched, after adding `platform.sql`. Three functions differ on the cloud only by Windows line endings, which are harmless. The cloud records 8 of the 20 migrations; the other 12 were run there by hand, with the same result |
| Demo seeds | All eight ran: accounts, master data with 85 CoA files uploaded to Storage, job orders, batches, signed certificate PDFs through Gotenberg, work in progress, saved searches, RD values. The first `seed:demo` left out three accounts; a second run added them |
| Memory | About 630 MB for the stack |
| Browser tests (Playwright, 1440, 834 and 390) | Full suite: **251 passed, 17 failed, 32 did not run** (they follow a failed step in the same file), 9 skipped, in 41 minutes. The cloud takes about 1.5 hours. Every failure was traced (below). After the two fixes, the invite and sign-in files pass at all three sizes (49 and 18 tests) |

### What the failures were

| Failures | Cause | Self-hosting problem? | Done |
| --- | --- | --- | --- |
| AD2 at three sizes: the invite page didn't name who added the person | **A bug in the seed script, not self-hosting.** `seed-batches-demo.ts` switched the audit log off for the whole database connection (`set_config('app.skip_audit','on',false)`). Through the transaction pooler that connection is reused by the API, so later API writes were randomly left out of the audit log, and the "who invited you" lookup found nothing. **The cloud uses the same kind of pooler, so it can happen there too** | No | Fixed: the seed and `check-batches-b.ts` switch audit off for their own transaction only |
| AD2 at three sizes: "Set password and sign in" didn't go in | **A latent bug on the cloud too.** Setting a password through the Supabase admin API ends the person's sessions. On the cloud, tokens are signed with asymmetric keys and the API checks them locally, so the dead session went unnoticed until its refresh failed, which signs the new person out within an hour. Self-hosted uses the legacy shared secret, so the API asks Auth and sees at once that the session is gone | No (it showed it sooner) | Fixed: after an invite, `POST /auth/set-password` signs the person in with the new password and returns that session; the page uses it. A reset still makes no session (App plan 3.4) |
| Users test at three sizes: invite link not `https` | The test expected an `https` link; a local stack gives `http://localhost:8000` | No (test assumption) | The test now accepts `http` |
| SR1, SR6, SR7 (8) and JO10 (2) | The tests name sample numbers from the cloud's own data, such as `SG.261015.008.RI.001`. Locally, PT Bukit Asam's company number is `005`, not `008`, because client numbers follow the order clients were created. The seed dates also follow the day the seed ran, so the date part differs | No (test data) | Open: the tests should look the sample up instead of naming it |
| A few sign-ins at random ("Something went wrong") | Our API's own limit of 20 sign-ins a minute per address answered 429. The local stack answers faster than Tokyo, so the suite signs in more often per minute | No (test speed) | None needed. Running fewer test files at once avoids it |

**Also on the cloud:** the leaked audit switch may still sit on one of the cloud pooler's connections from the last `seed:batches`. Pooled connections are recycled over time. Until then, some API writes there may be missing from the audit log.

## 6 · If the client chooses self-hosted

1. Rent the VPS (KVM 2 to start) in the lab's or owner's name (`Pertanyaan_untuk_Tim_SGSI.md` A2, A6).
2. Run `infra/supabase/` there with its own secrets, behind the same Caddy as the app, with only the gateway reachable from outside (`infra/supabase/README.md`, "Before using it for production").
3. Point Auth's mail at the lab's mail service (P6-8, A3).
4. Nightly backups: `pg_dump` plus a copy of `volumes/storage`, off the server, with the restore test (Phase 6 s5.4, P6-7).
5. Load test on that server (Phase 6 s4.1) before go-live.
6. Write the update routine into the runbook (Phase 6 s5.5): check Supabase's self-hosting changelog monthly, update the pinned images on a copy first.

Nothing in phases 1 to 5 needs to change. The cloud project `sgsi-lims` can stay as staging.
