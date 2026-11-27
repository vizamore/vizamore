import { prisma } from "@vizamore/db";
import { attachmentHeaders, readStoredFile } from "@vizamore/mail";
import { currentCustomer } from "@/lib/session";

/**
 * Streams a file shared in a conversation. Allowed for the customer who owns
 * the thread, or with ?t=<tracking token> for that enquiry's files.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const att = await prisma.messageAttachment.findUnique({
    where: { id },
    include: { message: { select: { customerId: true, lead: { select: { customerId: true, trackToken: true } } } } },
  });
  if (!att) return new Response("Not found", { status: 404 });

  const token = new URL(req.url).searchParams.get("t");
  const lead = att.message.lead;
  let allowed = !!(token && lead?.trackToken && token === lead.trackToken);
  if (!allowed) {
    const customer = await currentCustomer();
    allowed = !!customer && (att.message.customerId === customer.id || lead?.customerId === customer.id);
  }
  if (!allowed) return new Response("Not found", { status: 404 });

  const body = await readStoredFile(att.storagePath);
  if (!body) return new Response("The file is missing from the server.", { status: 410 });
  return new Response(new Uint8Array(body), { headers: attachmentHeaders(att) });
}
