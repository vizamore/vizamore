import { prisma } from "@vizamore/db";
import { attachmentHeaders, readStoredFile } from "@vizamore/mail";
import { currentStaff, customerWhere, leadWhere } from "@/lib/auth";

/** Streams a conversation file to staff who can see that enquiry or customer. */
export async function GET(_req: Request, ctx: RouteContext<"/files/[id]">) {
  const user = await currentStaff();
  if (!user) return new Response("Not found", { status: 404 });
  const { id } = await ctx.params;
  const att = await prisma.messageAttachment.findUnique({ where: { id }, include: { message: { select: { leadId: true, customerId: true } } } });
  if (!att) return new Response("Not found", { status: 404 });

  const { leadId, customerId } = att.message;
  const allowed = leadId
    ? !!(await prisma.lead.findFirst({ where: { AND: [{ id: leadId }, await leadWhere(user)] }, select: { id: true } }))
    : customerId
      ? !!(await prisma.customer.findFirst({ where: { AND: [{ id: customerId }, await customerWhere(user)] }, select: { id: true } }))
      : false;
  if (!allowed) return new Response("Not found", { status: 404 });

  const body = await readStoredFile(att.storagePath);
  if (!body) return new Response("The file is missing from the server.", { status: 410 });
  return new Response(new Uint8Array(body), { headers: attachmentHeaders(att) });
}
