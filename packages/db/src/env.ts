import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { config } from "dotenv";

let loaded = false;

/**
 * Loads the repo-root .env into process.env (without overriding values that
 * are already set, e.g. by systemd in production). Next.js only reads .env
 * files from each app's own folder, so server packages call this first.
 */
export function ensureEnv() {
  if (loaded) return;
  loaded = true;
  let dir = process.cwd();
  for (let i = 0; i < 8; i++) {
    const pkg = join(dir, "package.json");
    if (existsSync(pkg)) {
      try {
        if (JSON.parse(readFileSync(pkg, "utf8")).workspaces) {
          const file = join(dir, ".env");
          if (existsSync(file)) config({ path: file, quiet: true });
          return;
        }
      } catch {
        // keep walking
      }
    }
    const parent = dirname(dir);
    if (parent === dir) return;
    dir = parent;
  }
}
