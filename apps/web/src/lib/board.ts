import "server-only";
import { formatDay, formatRange, type EnquiryDetails } from "@vizamore/core";
import type { Prisma } from "@vizamore/db";
import type { BoardLead } from "@/components/account/enquiry-board";

/** What a customer may see of a lead: status events plus updates marked customer-visible. */
export const boardInclude = {
  assignedTo: { select: { name: true } },
  events: {
    where: { OR: [{ visibleToCustomer: true }, { type: { in: ["CREATED", "STATUS_CHANGED"] } }] },
    orderBy: { createdAt: "asc" },
    include: { actor: { select: { name: true } } },
  },
} satisfies Prisma.LeadInclude;

type LeadForBoard = Prisma.LeadGetPayload<{ include: typeof boardInclude }>;

export function toBoardLead(l: LeadForBoard): BoardLead {
  return {
    id: l.id,
    ref: l.ref,
    service: l.service,
    summary: l.summary,
    details: l.details as EnquiryDetails,
    from: l.travelFrom,
    to: l.travelTo,
    dates: l.travelFrom ? (l.travelTo ? formatRange(l.travelFrom, l.travelTo) : formatDay(l.travelFrom)) : null,
    status: l.status,
    consultant: l.assignedTo?.name.split(" ")[0] ?? null,
    createdAt: l.createdAt.toISOString(),
    updatedAt: l.updatedAt.toISOString(),
    events: l.events.map((e) => ({
      id: e.id,
      type: e.type,
      body: e.body,
      data: e.data as Record<string, unknown> | null,
      by: e.actor?.name.split(" ")[0] ?? null,
      at: e.createdAt.toISOString(),
    })),
  };
}
