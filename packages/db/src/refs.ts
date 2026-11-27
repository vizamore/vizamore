import { formatLeadRef } from "@vizamore/core/text";
import type { PrismaClient } from "./generated/prisma/client";

/**
 * Next lead reference for the current year, e.g. VZ-26-00042. The counter
 * row is bumped with a single INSERT ... ON CONFLICT so two enquiries at the
 * same moment can never share a number.
 */
export async function nextLeadRef(db: PrismaClient, now = new Date()): Promise<string> {
  const year = now.getUTCFullYear();
  const name = `lead-ref-${year}`;
  const rows = await db.$queryRaw<{ value: number }[]>`
    INSERT INTO "Counter" ("name", "value") VALUES (${name}, 1)
    ON CONFLICT ("name") DO UPDATE SET "value" = "Counter"."value" + 1
    RETURNING "value"`;
  return formatLeadRef(year, Number(rows[0]!.value));
}
