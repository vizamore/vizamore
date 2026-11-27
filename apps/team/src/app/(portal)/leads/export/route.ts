import { prisma, audit } from "@vizamore/db";
import { SERVICE_LABEL, STATUS_LABEL } from "@vizamore/core";
import { currentStaff, leadWhere, requestMeta } from "@/lib/auth";
import { filterWhere, parseLeadFilters } from "@/lib/leads-query";

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  // Guard against spreadsheet formula injection.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export async function GET(req: Request) {
  const user = await currentStaff();
  if (!user || !user.perms.has("leads.export")) return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const f = parseLeadFilters(Object.fromEntries(url.searchParams));
  const rows = await prisma.lead.findMany({
    where: { AND: [await leadWhere(user), filterWhere(f, user)] },
    orderBy: { createdAt: "desc" },
    take: 10_000,
    include: { assignedTo: { select: { name: true } }, team: { select: { name: true } }, customer: { select: { name: true, email: true } } },
  });
  const header = ["Reference", "Received (UTC)", "Service", "Enquiry", "Destination", "From", "To", "Phone", "Status", "Assigned to", "Team", "Customer", "Customer email", "Source"];
  const lines = [header.map(cell).join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.ref, r.createdAt.toISOString(), SERVICE_LABEL[r.service], r.summary, r.destination, r.travelFrom, r.travelTo, r.phoneE164,
        STATUS_LABEL[r.status], r.assignedTo?.name, r.team?.name, r.customer?.name, r.customer?.email, r.source,
      ].map(cell).join(","),
    );
  }
  const { ip } = await requestMeta();
  await audit(prisma, { actorId: user.id, action: "leads.exported", entity: "lead", summary: `Exported ${rows.length} leads`, ip });
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="vizamore-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
