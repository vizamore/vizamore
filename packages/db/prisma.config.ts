import { config } from "dotenv";
import { resolve } from "node:path";
import { defineConfig } from "prisma/config";

// One .env at the repo root serves every workspace.
config({ path: resolve(import.meta.dirname, "../../.env"), quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
