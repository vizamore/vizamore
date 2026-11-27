// Local PostgreSQL for development, no install needed.
//
// Runs a real PostgreSQL 18 server from the embedded-postgres package so the
// apps, the seed and the iRedMail fixture schema all talk to the same engine
// they will meet in production. Data lives in .data/pg (gitignored).
//
//   npm run db:start          start (initialises on first run)
//
// Connection string: postgresql://vizamore:vizamore@127.0.0.1:54329/vizamore

import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const dataDir = resolve(import.meta.dirname, "..", ".data", "pg");
const port = Number(process.env.DEV_DB_PORT ?? 54329);

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "vizamore",
  password: "vizamore",
  port,
  persistent: true,
  // UTF-8 regardless of the Windows locale, matching the production server.
  initdbFlags: ["--encoding=UTF8", "--locale=C", "--lc-ctype=C", "--set=timezone=UTC"],
  onLog: () => {},
  onError: (err) => console.error("[db]", err),
});

const fresh = !existsSync(resolve(dataDir, "PG_VERSION"));
if (fresh) {
  console.log("[db] initialising cluster in", dataDir);
  await pg.initialise();
}
await pg.start();

// Databases: our app DB, and "vmail" which mirrors iRedMail's mail schema so
// the mailbox driver runs its real SQL in development and tests.
for (const name of ["vizamore", "vmail"]) {
  try {
    await pg.createDatabase(name);
    console.log(`[db] created database ${name}`);
  } catch {
    // already exists
  }
}

// Prisma stores timestamps as UTC; keep the server on UTC so raw SQL agrees.
{
  const client = pg.getPgClient();
  await client.connect();
  for (const name of ["vizamore", "vmail"]) await client.query(`ALTER DATABASE ${name} SET timezone TO 'UTC'`);
  await client.end();
}

console.log(`[db] PostgreSQL ready on 127.0.0.1:${port} (user vizamore / vizamore)`);
console.log("[db] DATABASE_URL=postgresql://vizamore:vizamore@127.0.0.1:" + port + "/vizamore");

const stop = async () => {
  console.log("\n[db] stopping");
  await pg.stop();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

// Keep the process alive.
setInterval(() => {}, 1 << 30);
