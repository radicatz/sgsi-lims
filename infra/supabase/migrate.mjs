// Self-hosted Supabase for the LIMS, step 3: apply supabase/migrations to the local database. `pnpm selfhost:migrate`.
//
// First platform.sql (what Supabase Cloud adds by itself), as supabase_admin. Then each migration file runs once, in name
// order, in one transaction, as the `postgres` role (as on the cloud project), through psql inside the database container. Applied versions are recorded in supabase_migrations.schema_migrations, the table the
// Supabase CLI and the cloud project use, so a file is never applied twice. The storage buckets are rows in storage.buckets,
// a table the storage service creates on its first start, so this waits until Auth and Storage report healthy.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dir = join(root, "supabase", "migrations");
const DB = "supabase-db";

function psql(sql, { quiet = false, user = "postgres" } = {}) {
  const r = spawnSync("docker", ["exec", "-i", DB, "psql", "-U", user, "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-X", "-q", "-t", "-A", "--single-transaction"], { input: sql, encoding: "utf8" });
  if (r.status !== 0) {
    if (!quiet) process.stderr.write(r.stderr || r.stdout || String(r.error));
    return null;
  }
  return r.stdout;
}

function health(name) {
  const r = spawnSync("docker", ["inspect", "-f", "{{.State.Health.Status}}", name], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : "missing";
}

// Wait for the services whose tables the migrations use (auth.users, storage.buckets): up to 3 minutes.
const until = Date.now() + 180_000;
for (;;) {
  const states = ["supabase-db", "supabase-auth", "supabase-storage"].map((n) => [n, health(n)]);
  if (states.every(([, s]) => s === "healthy")) break;
  if (states.some(([, s]) => s === "missing")) {
    console.error("The stack is not running. Start it with `pnpm selfhost up -d`.");
    process.exit(1);
  }
  if (Date.now() > until) {
    console.error("Still waiting after 3 minutes: " + states.map(([n, s]) => `${n} ${s}`).join(", ") + ". See `pnpm selfhost logs`.");
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 3000));
}

// What the cloud project sets up by itself (automatic RLS on new tables); see platform.sql. Runs every time; safe to repeat.
if (psql(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "platform.sql"), "utf8"), { user: "supabase_admin" }) === null) {
  console.error("platform.sql failed.");
  process.exit(1);
}

const ok = psql(`create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text);`);
if (ok === null) process.exit(1);
const done = new Set((psql("select version from supabase_migrations.schema_migrations;") ?? "").split(/\r?\n/).filter(Boolean));

const files = readdirSync(dir).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();
let applied = 0;
for (const f of files) {
  const [, version, name] = f.match(/^(\d+)_(.+)\.sql$/);
  if (done.has(version)) continue;
  const body = readFileSync(join(dir, f), "utf8");
  const record = `\ninsert into supabase_migrations.schema_migrations (version, name) values ('${version}', '${name.replace(/'/g, "''")}');\n`;
  process.stdout.write(`Applying ${f} ... `);
  if (psql(body + record) === null) {
    console.error(`\nStopped at ${f}; nothing in it was applied. Fix it and run again.`);
    process.exit(1);
  }
  console.log("done");
  applied++;
}
console.log(applied ? `${applied} migration(s) applied.` : "The database is up to date.");
