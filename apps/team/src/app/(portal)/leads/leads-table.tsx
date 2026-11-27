"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SERVICE_LABEL, LEAD_STATUSES, STATUS_LABEL, formatPhone, timeAgo, type LeadStatus, type Service } from "@vizamore/core";
import { Button, NativeSelect, cn, useToast } from "@vizamore/ui";
import { bulkLeads } from "@/lib/actions/leads";
import { LeadStatusPill } from "@/components/bits";

type Row = {
  id: string;
  ref: string;
  service: Service;
  summary: string;
  customer: string | null;
  dates: string | null;
  phone: string;
  status: LeadStatus;
  assignee: string | null;
  createdAt: string;
};

/** Leads table with shift-click range selection and a bulk bar (MechBridge pattern). */
export function LeadsTable({
  rows,
  canAssign,
  canEdit,
  staff,
}: {
  rows: Row[];
  canAssign: boolean;
  canEdit: boolean;
  staff: { id: string; name: string; team: string | null }[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const last = useRef<number | null>(null);
  const [pending, start] = useTransition();
  const [assignTo, setAssignTo] = useState("");
  const [status, setStatus] = useState("");
  const bulk = canAssign || canEdit;
  const all = rows.length > 0 && rows.every((r) => selected.has(r.id));

  function toggle(i: number, shift: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      const id = rows[i]!.id;
      const on = !next.has(id);
      if (shift && last.current !== null) {
        const [a, b] = [Math.min(last.current, i), Math.max(last.current, i)];
        for (let k = a; k <= b; k++) on ? next.add(rows[k]!.id) : next.delete(rows[k]!.id);
      } else on ? next.add(id) : next.delete(id);
      last.current = i;
      return next;
    });
  }

  function apply(change: { assignTo?: string | null; status?: string }) {
    start(async () => {
      const res = await bulkLeads(Array.from(selected), change);
      toast({ tone: res.ok ? "success" : "error", message: res.message ?? (res.ok ? "Updated." : "Failed.") });
      if (res.ok) {
        setSelected(new Set());
        setAssignTo("");
        setStatus("");
        router.refresh();
      }
    });
  }

  return (
    <div>
      {bulk && selected.size ? (
        <div className="glass glass-strong sticky top-3 z-20 mb-3 flex flex-wrap items-center gap-3 rounded-lg px-4 py-3">
          <span className="font-bold">
            <span className="font-data">{selected.size}</span> selected
          </span>
          {canAssign ? (
            <span className="flex items-center gap-2">
              <NativeSelect
                label="Assign to"
                hideLabel
                size="sm"
                className="w-56"
                value={assignTo}
                onChange={setAssignTo}
                options={[
                  { value: "", label: "Assign to…" },
                  { value: "__none", label: "Nobody (unassign)" },
                  ...staff.map((s) => ({ value: s.id, label: s.team ? `${s.name} (${s.team})` : s.name })),
                ]}
              />
              <Button size="sm" variant="primary" isDisabled={!assignTo} isPending={pending} onPress={() => apply({ assignTo: assignTo === "__none" ? null : assignTo })}>
                Assign
              </Button>
            </span>
          ) : null}
          {canEdit ? (
            <span className="flex items-center gap-2">
              <NativeSelect
                label="Set status"
                hideLabel
                size="sm"
                className="w-48"
                value={status}
                onChange={setStatus}
                options={[{ value: "", label: "Set status…" }, ...LEAD_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))]}
              />
              <Button size="sm" variant="secondary" isDisabled={!status} isPending={pending} onPress={() => apply({ status })}>
                Apply
              </Button>
            </span>
          ) : null}
          <button type="button" onClick={() => setSelected(new Set())} className="ml-auto text-sm font-bold text-sky-700">
            Clear
          </button>
        </div>
      ) : null}

      <div className="card overflow-hidden max-md:border-0 max-md:bg-transparent max-md:shadow-none">
        <div className="overflow-x-auto">
          <table className="table-vz table-cards">
            <thead>
              <tr>
                {bulk ? (
                  <th className="w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all on this page"
                      checked={all}
                      onChange={() => setSelected(all ? new Set() : new Set(rows.map((r) => r.id)))}
                      className="size-4 accent-sky-600"
                    />
                  </th>
                ) : null}
                <th>Reference</th>
                <th>Enquiry</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Assigned</th>
                <th className="text-right">Received</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id} data-selected={selected.has(r.id)}>
                  {bulk ? (
                    <td data-label="">
                      <input
                        type="checkbox"
                        aria-label={`Select ${r.ref}`}
                        checked={selected.has(r.id)}
                        onChange={() => {}}
                        onClick={(e) => toggle(i, e.shiftKey)}
                        className="size-4 accent-sky-600"
                      />
                    </td>
                  ) : null}
                  <td data-label="Reference" className="whitespace-nowrap">
                    <Link href={`/leads/${r.id}`} className="font-data font-semibold text-sky-700 hover:underline">
                      {r.ref}
                    </Link>
                  </td>
                  <td data-label="Enquiry" className="max-w-[26rem]">
                    <Link href={`/leads/${r.id}`} className="block">
                      <span className="block truncate font-bold">{r.summary}</span>
                      <span className="block truncate text-sm text-ink-600">
                        {SERVICE_LABEL[r.service]}
                        {r.dates ? ` · ${r.dates}` : ""}
                        {r.customer ? ` · ${r.customer}` : ""}
                      </span>
                    </Link>
                  </td>
                  <td data-label="Phone" className="whitespace-nowrap font-data">
                    <a href={`tel:${r.phone}`} className="hover:text-sky-700">
                      {formatPhone(r.phone)}
                    </a>
                  </td>
                  <td data-label="Status" className="whitespace-nowrap">
                    <LeadStatusPill status={r.status} />
                  </td>
                  <td data-label="Assigned" className={cn("whitespace-nowrap", !r.assignee && "text-ink-500")}>
                    {r.assignee ?? "Unassigned"}
                  </td>
                  <td data-label="Received" className="whitespace-nowrap text-right font-data text-sm text-ink-600" title={new Date(r.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}>
                    {timeAgo(new Date(r.createdAt))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
