"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, audit } from "@vizamore/db";
import { COUNTRIES } from "@vizamore/core";
import { Forbidden, actionUser, customerWhere, requestMeta } from "@/lib/auth";

const NAT = new Set(COUNTRIES.map((c) => c.code));
const schema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(120),
  nationality: z.string().refine((c) => NAT.has(c), "Pick a nationality."),
  notes: z.string().max(2000).optional(),
});

export async function updateCustomer(id: string, input: unknown): Promise<{ ok: boolean; message?: string }> {
  try {
    const user = await actionUser("customers.edit");
    const c = await prisma.customer.findFirst({ where: { AND: [{ id }, await customerWhere(user)] } });
    if (!c) return { ok: false, message: "That customer isn't in your list." };
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
    await prisma.customer.update({ where: { id }, data: { name: parsed.data.name, nationality: parsed.data.nationality, notes: parsed.data.notes || null } });
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "customer.updated", entity: "customer", entityId: id, summary: `Updated customer ${parsed.data.name}`, ip });
    revalidatePath(`/customers/${id}`);
    return { ok: true, message: "Customer saved." };
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    throw e;
  }
}
