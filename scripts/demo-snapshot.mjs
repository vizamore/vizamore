// Copies published tours and open job postings from the local database into
// apps/web/src/demo/snapshot.json, the data the static review build shows.
// Run after seeding: npm run demo:snapshot
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config({ path: resolve(import.meta.dirname, "../.env") });
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

// Seeded packages only: uploads and test rows don't exist on a static host.
const packages = (
  await client.query(
    `SELECT * FROM "TourPackage"
     WHERE status = 'PUBLISHED' AND "heroImage" NOT LIKE '/uploads%' AND title NOT LIKE 'E2E%'
     ORDER BY featured DESC, "sortOrder" ASC, "createdAt" DESC`,
  )
).rows.map((p) => ({ ...p, gallery: (p.gallery ?? []).filter((g) => !String(g).startsWith("/uploads")) }));

const postings = (
  await client.query(
    `SELECT p.*, row_to_json(d) AS department FROM "CareerPosting" p
     LEFT JOIN "Department" d ON d.id = p."departmentId"
     WHERE p.status = 'OPEN' ORDER BY p."publishedAt" DESC NULLS LAST`,
  )
).rows;

await client.end();
const out = resolve(import.meta.dirname, "../apps/web/src/demo/snapshot.json");
writeFileSync(out, JSON.stringify({ takenAt: new Date().toISOString(), packages, postings }, null, 1) + "\n");
console.log(`Snapshot: ${packages.length} tours, ${postings.length} postings -> ${out}`);
