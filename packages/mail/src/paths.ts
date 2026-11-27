import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";

import { config } from "dotenv";

let cachedRoot: string | undefined;
let envLoaded = false;

/** Loads the repo-root .env once (Next only reads each app's own folder). */
export function ensureMailEnv() {
  if (envLoaded) return;
  envLoaded = true;
  const file = join(repoRoot(), ".env");
  if (existsSync(file)) config({ path: file, quiet: true });
}

/** Repo root: the nearest ancestor with a package.json that declares workspaces. */
export function repoRoot(): string {
  if (cachedRoot) return cachedRoot;
  let dir = process.cwd();
  for (let i = 0; i < 8; i++) {
    const pkg = join(dir, "package.json");
    if (existsSync(pkg)) {
      try {
        if (JSON.parse(readFileSync(pkg, "utf8")).workspaces) return (cachedRoot = dir);
      } catch {
        // keep walking
      }
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return (cachedRoot = process.cwd());
}

/** Resolves a path from env: absolute as-is, relative against the repo root. */
export function fromRoot(p: string): string {
  return isAbsolute(p) ? p : resolve(repoRoot(), p);
}

export function uploadDir(): string {
  return fromRoot(process.env.UPLOAD_DIR || "uploads");
}

export function devMailDir(): string {
  return fromRoot(process.env.DEV_MAIL_DIR || ".dev-mail");
}
