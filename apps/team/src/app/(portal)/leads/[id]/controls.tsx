"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash } from "lucide-react";
import { LEAD_STATUSES, STATUS_LABEL, type LeadStatus } from "@vizamore/core";
import { Button, Checkbox, GlassDialog, NativeSelect, Segmented, TextArea, useToast } from "@vizamore/ui";
import { addLeadNote, assignLead, deleteLead, setLeadStatus } from "@/lib/actions/leads";

export function LeadControls({
  id,
  status,
  assigneeId,
  assigneeName,
  team,
  canEdit,
  canAssign,
  staff,
  hasCustomer,
}: {
  id: string;
  status: LeadStatus;
  assigneeId: string | null;
  assigneeName: string | null;
  team: string | null;
  canEdit: boolean;
  canAssign: boolean;
  staff: { id: string; name: string; team: string | null }[];
  hasCustomer: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [next, setNext] = useState<string>(status);
  const [notify, setNotify] = useState(true);
  const [who, setWho] = useState(assigneeId ?? "");
  const [pending, start] = useTransition();

  const done = (r: { ok: boolean; message?: string }) => {
    toast({ tone: r.ok ? "success" : "error", message: r.message ?? (r.ok ? "Saved." : "Couldn't save.") });
    if (r.ok) router.refresh();
  };

  return (
    <div className="grid gap-5">
      {canEdit ? (
        <div className="grid gap-3">
          <NativeSelect label="Status" value={next} onChange={setNext} options={LEAD_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))} />
          {hasCustomer ? (
            <Checkbox isSelected={notify} onChange={setNotify}>
              Email the customer about the new status
            </Checkbox>
          ) : null}
          <Button variant="primary" isDisabled={next === status} isPending={pending} onPress={() => start(async () => done(await setLeadStatus(id, next, { notify })))}>
            Update status
          </Button>
        </div>
      ) : null}

      <div className="grid gap-3 border-t border-ink-100 pt-5">
        {canAssign ? (
          <>
            <NativeSelect
              label="Consultant"
              value={who}
              onChange={setWho}
              options={[{ value: "", label: "Unassigned" }, ...staff.map((s) => ({ value: s.id, label: `${s.name}${s.team ? ` (${s.team})` : ""}` }))]}
            />
            <Button variant="secondary" isDisabled={(who || null) === assigneeId} isPending={pending} onPress={() => start(async () => done(await assignLead(id, who || null)))}>
              Save assignment
            </Button>
          </>
        ) : (
          <p>
            <span className="block text-sm font-bold text-ink-600">Consultant</span>
            {assigneeName ?? "Unassigned"}
          </p>
        )}
        <p className="text-sm text-ink-600">Team: {team ?? "None"}</p>
      </div>
    </div>
  );
}

export function LeadComposer({ id, hasCustomer }: { id: string; hasCustomer: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useState<"note" | "customer">("note");
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="rounded-lg bg-ink-50 p-4">
      <Segmented
        label="Who sees this"
        size="sm"
        value={mode}
        onChange={setMode}
        options={[
          { value: "note", label: "Internal note" },
          { value: "customer", label: "Update to customer" },
        ]}
      />
      <TextArea
        className="mt-3"
        label={mode === "note" ? "Note for the team" : "Message the customer sees"}
        help={mode === "customer" ? (hasCustomer ? "Shown in their account and emailed to them." : "No customer account on this lead, so this can't be sent.") : "Only staff can see notes."}
        value={text}
        onChange={setText}
        rows={3}
        maxLength={4000}
      />
      <div className="mt-3 flex justify-end">
        <Button
          variant={mode === "customer" ? "primary" : "dark"}
          size="sm"
          isPending={pending}
          isDisabled={text.trim().length < 2 || (mode === "customer" && !hasCustomer)}
          onPress={() =>
            start(async () => {
              const r = await addLeadNote(id, text, mode === "customer");
              toast({ tone: r.ok ? "success" : "error", message: r.message ?? "" });
              if (r.ok) {
                setText("");
                router.refresh();
              }
            })
          }
        >
          {mode === "customer" ? "Send update" : "Save note"}
        </Button>
      </div>
    </div>
  );
}

export function DeleteLeadButton({ id, ref_ }: { id: string; ref_: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <Button variant="ghost" size="sm" onPress={() => setOpen(true)} className="text-error hover:bg-error-bg">
        <Trash aria-hidden className="size-4" /> Delete
      </Button>
      <GlassDialog isOpen={open} onOpenChange={setOpen} title={`Delete ${ref_}?`} size="sm">
        <p className="mt-3 text-ink-700">The lead and its whole history are removed permanently. Use this for spam or duplicates only; close real enquiries instead.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onPress={() => setOpen(false)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            isPending={pending}
            onPress={() =>
              start(async () => {
                const r = await deleteLead(id);
                toast({ tone: r.ok ? "success" : "error", message: r.message ?? "" });
                if (r.ok) router.replace("/leads");
              })
            }
          >
            Delete permanently
          </Button>
        </div>
      </GlassDialog>
    </>
  );
}
