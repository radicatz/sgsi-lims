// Point the app at the cloud project or at the self-hosted stack: `pnpm env:selfhost` / `pnpm env:cloud`.
// The API, the seed scripts and the browser tests all read the repo's .env, so this swaps that one file:
// the current .env is saved back as .env.cloud or .env.selfhost (whichever it is), then the chosen one is copied in.
// Restart `pnpm dev` afterwards. Neither file is tracked by git.
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const target = process.argv[2];
if (target !== "cloud" && target !== "selfhost" && target !== "status") {
  console.error("Usage: node infra/supabase/switch-env.mjs cloud|selfhost|status");
  process.exit(1);
}
const envPath = join(root, ".env");
const current = existsSync(envPath) && /^LIMS_BACKEND=selfhost\s*$/m.test(readFileSync(envPath, "utf8")) ? "selfhost" : "cloud";
if (target === "status") {
  const url = existsSync(envPath) ? (readFileSync(envPath, "utf8").match(/^SUPABASE_URL=(.*)$/m)?.[1] ?? "not set") : "no .env";
  console.log(`.env points at ${current === "cloud" ? "the cloud project" : "the self-hosted stack"} (${url.trim()}).`);
  console.log(`Saved: .env.cloud ${existsSync(join(root, ".env.cloud")) ? "yes" : "no"}, .env.selfhost ${existsSync(join(root, ".env.selfhost")) ? "yes" : "no"}.`);
  process.exit(0);
}
if (current === target) {
  console.log(`.env already points at ${target === "cloud" ? "the cloud project" : "the self-hosted stack"}.`);
  process.exit(0);
}
const from = join(root, `.env.${target}`);
if (!existsSync(from)) {
  console.error(target === "selfhost" ? "No .env.selfhost yet. Run `pnpm selfhost:setup` first." : "No .env.cloud to go back to.");
  process.exit(1);
}
if (existsSync(envPath)) copyFileSync(envPath, join(root, `.env.${current}`));   // keeps any edit made while it was active
copyFileSync(from, envPath);
console.log(`.env now points at ${target === "cloud" ? "the cloud project" : "the self-hosted stack (infra/supabase)"}. Restart pnpm dev.`);
