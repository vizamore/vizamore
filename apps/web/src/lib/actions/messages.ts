"use server";

import { prisma } from "@vizamore/db";
import { rateLimit } from "@vizamore/auth/ratelimit";
import { loadThread, markThreadRead, postMessage, type PostResult, type ThreadMessage } from "@vizamore/mail";
import { clientIp, currentCustomer } from "@/lib/session";

/**
 * Who is asking about which thread. A signed-in customer can use their own
 * enquiries and their profile thread; anyone holding a tracking link can use
 * that one enquiry.
 */
export type ThreadScope = { kind: "lead"; leadId: string; token?: string } | { kind: "profile" };

async function resolve(scope: ThreadScope): Promise<{ leadId: string } | { customerId: string } | null> {
  if (scope.kind === "profile") {
    const customer = await currentCustomer();
    return customer ? { customerId: customer.id } : null;
  }
  const lead = await prisma.lead.findUnique({ where: { id: scope.leadId }, select: { id: true, customerId: true, trackToken: true } });
  if (!lead) return null;
  if (scope.token && lead.trackToken && scope.token === lead.trackToken) return { leadId: lead.id };
  const customer = await currentCustomer();
  if (customer && lead.customerId === customer.id) return { leadId: lead.id };
  return null;
}

export async function sendCustomerMessage(scope: ThreadScope, form: FormData): Promise<PostResult> {
  const ip = await clientIp();
  const limit = await rateLimit(`msg:ip:${ip}`, 30, 600);
  if (!limit.ok) return { ok: false, message: "You're sending a lot at once. Try again in a few minutes." };
  const target = await resolve(scope);
  if (!target) return { ok: false, message: "This conversation isn't available. Sign in again or reopen your tracking link." };
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  return postMessage({
    ...("leadId" in target ? { leadId: target.leadId } : { customerId: target.customerId }),
    author: "CUSTOMER",
    body: String(form.get("body") ?? ""),
    files,
  });
}

export async function fetchCustomerThread(scope: ThreadScope): Promise<ThreadMessage[]> {
  const target = await resolve(scope);
  if (!target) return [];
  await markThreadRead(target, "CUSTOMER");
  return loadThread(target);
}
