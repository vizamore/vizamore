"use server";

import { z } from "zod";
import { prisma } from "@vizamore/db";
import { currentCustomer, userAgent } from "@/lib/session";

const sub = z.object({
  endpoint: z.string().url().max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) }),
});

/** Saves this device's push subscription for the signed-in customer. */
export async function savePushSubscription(raw: unknown): Promise<{ ok: boolean }> {
  const customer = await currentCustomer();
  const parsed = sub.safeParse(raw);
  if (!customer || !parsed.success) return { ok: false };
  const { endpoint, keys } = parsed.data;
  await prisma.pushSubscription.upsert({
    where: { endpoint },
    create: { endpoint, p256dh: keys.p256dh, auth: keys.auth, customerId: customer.id, userAgent: (await userAgent())?.slice(0, 300) ?? null },
    update: { p256dh: keys.p256dh, auth: keys.auth, customerId: customer.id },
  });
  return { ok: true };
}

export async function removePushSubscription(endpoint: string): Promise<void> {
  const customer = await currentCustomer();
  if (!customer) return;
  await prisma.pushSubscription.deleteMany({ where: { endpoint, customerId: customer.id } });
}
