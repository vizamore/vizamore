import type { Prisma, PrismaClient } from "./generated/prisma/client";

export async function audit(
  db: PrismaClient | Prisma.TransactionClient,
  entry: {
    actorId?: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    summary: string;
    data?: Prisma.InputJsonValue;
    ip?: string | null;
  },
) {
  await db.auditLog.create({
    data: {
      actorId: entry.actorId ?? null,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId ?? null,
      summary: entry.summary,
      data: entry.data,
      ip: entry.ip ?? null,
    },
  });
}
