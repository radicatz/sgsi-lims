// Self-hosted Supabase for the LIMS, step 1: write the secrets. Run from the repo root: `pnpm selfhost:setup`.
//
// Writes two files, neither tracked by git:
//   infra/supabase/.env   the stack's settings: database password, JWT secret, API keys, Auth and mail settings.
//                         Made from the official .env.example with fresh random secrets (the same values the
//                         official utils/generate-keys.sh makes) and the LIMS settings below.
//   .env.selfhost         the app's settings for this stack (API, seeds and browser tests read .env; switch with
//                         `pnpm env:selfhost` and back with `pnpm env:cloud`).
//
// An existing infra/supabase/.env is kept, because the database was created with its password: delete
// infra/supabase/volumes/db/data and pass --force to start over. .env.selfhost is always rewritten from it.
import { createHmac, randomBytes } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const stackEnv = join(here, ".env");
const force = process.argv.includes("--force");

const hex = (n) => randomBytes(n).toString("hex");
const b64 = (n) => randomBytes(n).toString("base64");
const b64url = (s) => Buffer.from(s).toString("base64url");
function jwt(role, secret) {
  const iat = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64url(JSON.stringify({ role, iss: "supabase", iat, exp: iat + 5 * 365 * 24 * 3600 }));   // 5 years, as the official script
  const sig = createHmac("sha256", secret).update(`${head}.${body}`).digest("base64url");
  return `${head}.${body}.${sig}`;
}

/** KEY=value lines of a .env file (comments and blanks skipped; one level of quotes removed). */
function readEnv(path) {
  const out = {};
  if (!existsSync(path)) return out;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m) out[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}

/** The app's current cloud settings: .env.cloud once `pnpm env:selfhost` has run, otherwise .env. */
const appEnvPath = readEnv(join(root, ".env")).LIMS_BACKEND === "selfhost" ? join(root, ".env.cloud") : join(root, ".env");
const app = readEnv(appEnvPath);
const webOrigin = app.WEB_ORIGIN || "http://localhost:5173";

if (!existsSync(stackEnv) || force) {
  const jwtSecret = b64(30);
  const set = {
    // Secrets
    POSTGRES_PASSWORD: hex(16),
    JWT_SECRET: jwtSecret,
    ANON_KEY: jwt("anon", jwtSecret),
    SERVICE_ROLE_KEY: jwt("service_role", jwtSecret),
    DASHBOARD_PASSWORD: hex(16),
    SECRET_KEY_BASE: b64(48),
    REALTIME_DB_ENC_KEY: hex(8),
    VAULT_ENC_KEY: hex(16),
    PG_META_CRYPTO_KEY: b64(24),
    LOGFLARE_PUBLIC_ACCESS_TOKEN: b64(24),
    LOGFLARE_PRIVATE_ACCESS_TOKEN: b64(24),
    S3_PROTOCOL_ACCESS_KEY_ID: hex(16),
    S3_PROTOCOL_ACCESS_KEY_SECRET: hex(32),
    MINIO_ROOT_PASSWORD: hex(16),
    // Both compose files, so `docker compose` run inside infra/supabase picks up the LIMS changes too
    COMPOSE_PATH_SEPARATOR: ":",
    COMPOSE_FILE: "docker-compose.yml:docker-compose.lims.yml",
    // LIMS settings: the cloud project's Auth setup (accounts are made by invite only; email and password sign-in)
    POOLER_TENANT_ID: "sgsi-lims",
    STUDIO_DEFAULT_ORGANIZATION: "SGSI",
    STUDIO_DEFAULT_PROJECT: "sgsi-lims",
    SITE_URL: webOrigin,
    ADDITIONAL_REDIRECT_URLS: `${webOrigin}/**`,
    DISABLE_SIGNUP: "true",
    ENABLE_EMAIL_AUTOCONFIRM: "false",
    ENABLE_PHONE_SIGNUP: "false",
    ENABLE_PHONE_AUTOCONFIRM: "false",
    // Mail goes to Mailpit (docker-compose.lims.yml); its web page is http://localhost:8025
    SMTP_HOST: "supabase-mail",
    SMTP_PORT: "1025",
    SMTP_ADMIN_EMAIL: "no-reply@sgsi-lims.local",
    SMTP_SENDER_NAME: "SGSI LIMS",
    OPENAI_API_KEY: "",
  };
  const lines = readFileSync(join(here, ".env.example"), "utf8").split(/\r?\n/);
  const seen = new Set();
  const out = lines.map((line) => {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=/);
    if (!m || !(m[1] in set)) return line;
    seen.add(m[1]);
    return `${m[1]}=${set[m[1]]}`;
  });
  const extra = Object.keys(set).filter((k) => !seen.has(k));
  if (extra.length) out.push("", "# Added by setup.mjs", ...extra.map((k) => `${k}=${set[k]}`));
  writeFileSync(stackEnv, out.join("\n"));
  console.log(`Wrote infra/supabase/.env with new secrets${force ? " (--force)" : ""}.`);
} else {
  console.log("Kept infra/supabase/.env (the database was made with its password). Pass --force to replace it.");
}

const s = readEnv(stackEnv);
const port = s.API_GW_HTTP_PORT || s.KONG_HTTP_PORT || "8000";
const replaced = {
  SUPABASE_URL: `http://localhost:${port}`,
  SUPABASE_PUBLISHABLE_KEY: s.ANON_KEY,          // legacy anon key: the self-hosted gateway accepts it where the cloud takes sb_publishable_
  SUPABASE_SECRET_KEY: s.SERVICE_ROLE_KEY,       // legacy service_role key, in place of sb_secret_
  DATABASE_URL: `postgres://postgres.${s.POOLER_TENANT_ID}:${s.POSTGRES_PASSWORD}@localhost:${s.POOLER_PROXY_PORT_TRANSACTION || "6543"}/${s.POSTGRES_DB || "postgres"}`,
};
// The other app settings (API port, web origin, time zone, PDF service, demo password) carry over as written.
const keep = existsSync(appEnvPath)
  ? readFileSync(appEnvPath, "utf8").split(/\r?\n/).filter((line) => {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/);
      return m && !(m[1] in replaced) && m[1] !== "LIMS_BACKEND";
    })
  : [];
const body = [
  "# The app's settings for the self-hosted Supabase in infra/supabase. Written by `pnpm selfhost:setup`; do not commit.",
  "# Use it with `pnpm env:selfhost` (copies it to .env) and go back with `pnpm env:cloud`.",
  "LIMS_BACKEND=selfhost",
  "",
  ...Object.entries(replaced).map(([k, v]) => `${k}=${v}`),
  "",
  `# Copied from ${appEnvPath === join(root, ".env") ? ".env" : ".env.cloud"}`,
  ...keep,
  "",
].join("\n");
writeFileSync(join(root, ".env.selfhost"), body);
console.log("Wrote .env.selfhost. Next: pnpm selfhost up -d, then pnpm selfhost:migrate.");

// Keep a copy of the cloud settings the first time, so `pnpm env:cloud` can always go back.
if (appEnvPath === join(root, ".env") && !existsSync(join(root, ".env.cloud"))) {
  copyFileSync(join(root, ".env"), join(root, ".env.cloud"));
  console.log("Saved your current .env as .env.cloud.");
}
