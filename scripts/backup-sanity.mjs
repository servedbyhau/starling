/**
 * Backs up the site's content: every document (projects, pages, settings, drafts too) and every
 * uploaded image and video, as one .tar.gz file.
 *
 *   npm run backup
 *
 * GitHub also runs it every Sunday (.github/workflows/backup.yml) and keeps each archive 90 days.
 *
 * Files go to ./backups (git-ignored), or to BACKUP_DIR if set, e.g. a Google Drive folder:
 *   BACKUP_DIR="G:/My Drive/Starling backups" npm run backup
 * Only the newest BACKUP_KEEP files (default 10) are kept; older backups made by this script
 * are deleted.
 *
 * It signs in with the read token in .env.local (SANITY_API_READ_TOKEN), so it needs no
 * `sanity login`. Restoring needs a write token and replaces content, so it is done by hand:
 *   npx sanity dataset import backups/<file>.tar.gz production --replace
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const dir = resolve(process.env.BACKUP_DIR || "backups");
const keep = Math.max(1, Number(process.env.BACKUP_KEEP) || 10);
const prefix = `starling-${dataset}-`;

const token = process.env.SANITY_AUTH_TOKEN || process.env.SANITY_API_READ_TOKEN;
if (!token) {
  console.error("No token: set SANITY_API_READ_TOKEN in .env.local, or as a repository secret for the weekly GitHub backup.");
  process.exit(1);
}

// Local time, e.g. 2026-12-16-1430: file names sort in time order.
const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
const file = join(dir, `${prefix}${stamp}.tar.gz`);
mkdirSync(dir, { recursive: true });

console.log(`Backing up dataset "${dataset}" to ${file}`);
// Runs the project's own Sanity CLI with Node directly (no shell), so paths with spaces work.
const sanityCli = join(createRequire(import.meta.url).resolve("sanity/package.json"), "..", "bin", "sanity");
const result = spawnSync(process.execPath, [sanityCli, "dataset", "export", dataset, file, "--overwrite"], {
  stdio: "inherit",
  env: { ...process.env, SANITY_AUTH_TOKEN: token },
});
if (result.status !== 0) {
  console.error("Backup failed; older backups were left untouched.");
  process.exit(result.status ?? 1);
}

const old = readdirSync(dir)
  .filter((name) => name.startsWith(prefix) && name.endsWith(".tar.gz"))
  .sort()
  .slice(0, -keep);
for (const name of old) {
  rmSync(join(dir, name));
  console.log(`Removed old backup ${name}`);
}
console.log("Backup done.");
