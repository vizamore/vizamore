"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Chat, ChevronDown, Plane } from "@vizamore/ui/icons";
import { BOARD_HINT, BOARD_LABEL, BOARD_STEPS, SERVICE_LABEL, boardStepIndex, type LeadStatus, type Service } from "@vizamore/core";
import { BoardStatus, cn, type BoardTone, type ConversationMessage } from "@vizamore/ui";
import { CustomerConversation } from "@/components/conversation/customer-conversation";

export type BoardLead = {
  id: string;
  ref: string;
  service: Service;
  summary: string;
  dates: string | null;
  status: LeadStatus;
  consultant: string | null;
  createdAt: string;
  updatedAt: string;
  events: { id: string; type: string; body: string | null; data: Record<string, unknown> | null; by: string | null; at: string }[];
  /** Present on the account page: this enquiry's conversation with its consultant. */
  messages?: ConversationMessage[];
  unread?: number;
};

const TONE: Record<LeadStatus, BoardTone> = {
  NEW: "info",
  CONTACTED: "progress",
  QUOTED: "attention",
  IN_PROGRESS: "progress",
  COMPLETED: "success",
  CLOSED: "muted",
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });

/** The customer's enquiries, set like rows on a departures board. */
export function EnquiryBoard({ leads }: { leads: BoardLead[] }) {
  return (
    <ul className="grid gap-4" aria-label="Your enquiries">
      {leads.map((l, i) => (
        <BoardRow key={l.id} lead={l} defaultOpen={i === 0} />
      ))}
    </ul>
  );
}

function BoardRow({ lead, defaultOpen }: { lead: BoardLead; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [talk, setTalk] = useState(false);
  const step = boardStepIndex(lead.status);
  const closed = lead.status === "CLOSED";

  return (
    <li id={lead.ref} className="glass glass-strong scroll-mt-28 overflow-hidden rounded-xl">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-3 font-data text-sm font-semibold uppercase tracking-[0.08em] text-ink-600">
            <span className="rounded-sm bg-deep px-2 py-1 text-snow">{lead.ref}</span>
            {SERVICE_LABEL[lead.service]}
          </p>
          <BoardStatus label={BOARD_LABEL[lead.status]} tone={TONE[lead.status]} animate />
        </div>
        <h2 className="mt-3 text-[1.5rem] font-extrabold leading-snug">{lead.summary}</h2>
        <p className="mt-1 text-ink-600">
          {lead.dates ? <span className="font-data">{lead.dates}</span> : null}
          {lead.dates && lead.consultant ? " · " : null}
          {lead.consultant ? <>Consultant: {lead.consultant}</> : null}
        </p>

        {!closed ? (
          <div className="mt-6" aria-label={`Progress: step ${step + 1} of ${BOARD_STEPS.length}, ${BOARD_LABEL[lead.status]}`}>
            <ol className="relative grid grid-cols-5 gap-1" aria-hidden>
              <span className="absolute left-[10%] right-[10%] top-[13px] border-t-[2.5px] border-dotted border-sky-200" />
              <span
                className="absolute left-[10%] top-[13px] border-t-[2.5px] border-sky-500 transition-[width] duration-700"
                style={{ width: `${(Math.max(step, 0) / (BOARD_STEPS.length - 1)) * 80}%` }}
              />
              {BOARD_STEPS.map((s, i) => (
                <li key={s} className="relative flex flex-col items-center text-center">
                  <span
                    className={cn(
                      "relative grid size-7 place-items-center rounded-full border-2",
                      i < step && "border-sky-500 bg-sky-500",
                      i === step && "border-deep bg-deep text-snow",
                      i > step && "border-sky-200 bg-white",
                    )}
                  >
                    {i === step ? <Plane className="size-3.5" /> : null}
                  </span>
                  <span className={cn("mt-2 hidden text-[0.8125rem] font-semibold leading-tight sm:block", i <= step ? "text-deep" : "text-ink-500")}>
                    {BOARD_LABEL[s]}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        <p className="mt-4 rounded-md bg-sky-50 px-4 py-3 text-[0.975rem] text-sky-900">{BOARD_HINT[lead.status]}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-11 items-center gap-2 rounded-pill px-1 font-bold text-sky-700 hover:text-sky-800"
          >
            {open ? "Hide updates" : `See updates (${lead.events.length})`}
            <ChevronDown aria-hidden className={cn("size-4 transition-transform", open && "rotate-180")} />
          </button>
          {lead.messages ? (
            <button
              type="button"
              aria-expanded={talk}
              onClick={() => setTalk((o) => !o)}
              className="inline-flex h-11 items-center gap-2 rounded-pill px-1 font-bold text-sky-700 hover:text-sky-800"
            >
              <Chat aria-hidden className="size-4" />
              {talk ? "Hide messages" : `Messages and files (${lead.messages.length})`}
              {lead.unread ? <span className="grid h-6 min-w-6 place-items-center rounded-pill bg-coral-500 px-1.5 font-data text-xs font-semibold text-deep">{lead.unread}</span> : null}
            </button>
          ) : null}
        </div>
      </div>

      {lead.messages && talk ? (
        <div className="border-t border-ink-200/70 bg-white/50 p-5 sm:p-6">
          <CustomerConversation
            scope={{ kind: "lead", leadId: lead.id }}
            initial={lead.messages}
            label={`Messages about ${lead.ref}`}
            emptyText="No messages yet. Ask your consultant anything, or send documents they need."
          />
        </div>
      ) : null}

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-ink-200/70 bg-white/50"
          >
            <ol className="space-y-5 p-5 sm:p-6">
              {[...lead.events].reverse().map((e) => (
                <li key={e.id} className="grid grid-cols-[auto_1fr] gap-x-4">
                  <span aria-hidden className={cn("mt-1.5 size-2.5 rounded-full", e.type === "CUSTOMER_UPDATE" ? "bg-sky-500" : "bg-ink-300")} />
                  <div>
                    <p className="font-data text-sm text-ink-600">
                      {when(e.at)}
                      {e.by ? ` · ${e.by}` : ""}
                    </p>
                    <p className="mt-0.5 text-deep">{describe(e)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

function describe(e: BoardLead["events"][number]): string {
  if (e.type === "CREATED") return "We received your enquiry.";
  if (e.type === "STATUS_CHANGED") {
    const to = e.data?.to as LeadStatus | undefined;
    return to ? `Status changed to "${BOARD_LABEL[to]}".` : "Status updated.";
  }
  return e.body ?? "Update from your consultant.";
}
