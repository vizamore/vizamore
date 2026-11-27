import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";
import { ensureEnv } from "./env";

export * from "./generated/prisma/client";

const globalForPrisma = globalThis as unknown as { __vzPrisma?: PrismaClient };

function create(): PrismaClient {
  ensureEnv();
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env at the repo root.");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

/** Shared client. Reused across hot reloads in development. */
export const prisma: PrismaClient = globalForPrisma.__vzPrisma ?? create();
if (process.env.NODE_ENV !== "production") globalForPrisma.__vzPrisma = prisma;

export { ensureEnv } from "./env";
export { nextLeadRef } from "./refs";
export { audit } from "./audit";
export { getSetting, setSetting, SETTING_DEFAULTS, type SettingKey } from "./settings";
