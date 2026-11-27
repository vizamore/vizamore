"use client";

import { useState, useTransition } from "react";
import { Copy, ExternalLink, Mail } from "lucide-react";
import { COUNTRIES } from "@vizamore/core";
import { Button, SearchSelect, TextField, useToast, type SelectSection } from "@vizamore/ui";
import { getTrackingLink, sendTrackingLink, updateLeadContact } from "@/lib/actions/conversations";

const NAT: SelectSection[] = [
  {
    id: "nat",
    options: COUNTRIES.filter((c) => c.nationality)
      .map((c) => ({ value: c.code, label: c.nationality!, sublabel: c.name, flag: c.code }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  },
];

/**
 * Contact details staff can fill in or correct, and the customer's private
 * tracking link (copy it into WhatsApp, or email it).
 */
export function ContactPanel({
  id,
  canEdit,
  initial,
  hasAccount,
}: {
  id: string;
  canEdit: boolean;
  initial: { name: string; email: string; nationality: string | null };
  hasAccount: boolean;
}) {
  const toast = useToast();
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [nationality, setNationality] = useState<string | null>(initial.nationality);
  const [link, setLink] = useState<string | null>(null);
  const [saving, startSave] = useTransition();
  const [sending, startSend] = useTransition();
  const [loading, startLoad] = useTransition();

  const dirty = name !== initial.name || email !== initial.email || (nationality ?? null) !== (initial.nationality ?? null);

  function save() {
    startSave(async () => {
      const r = await updateLeadContact(id, { name, email, nationality: nationality ?? "" });
      toast({ tone: r.ok ? "success" : "error", message: r.message ?? (r.ok ? "Saved." : "Couldn't save.") });
    });
  }

  function showLink(then?: (url: string) => void) {
    startLoad(async () => {
      const r = await getTrackingLink(id);
      if (!r.ok) {
        toast({ tone: "error", message: r.message });
        return;
      }
      setLink(r.url);
      then?.(r.url);
    });
  }

  function copy() {
    showLink(async (url) => {
      try {
        await navigator.clipboard.writeText(url);
        toast({ tone: "success", message: "Tracking link copied." });
      } catch {
        toast({ tone: "info", message: "Select the link below and copy it." });
      }
    });
  }

  function email_() {
    startSend(async () => {
      if (dirty) {
        const saved = await updateLeadContact(id, { name, email, nationality: nationality ?? "" });
        if (!saved.ok) {
          toast({ tone: "error", message: saved.message });
          return;
        }
      }
      const r = await sendTrackingLink(id);
      toast({ tone: r.ok ? "success" : "error", message: r.message ?? "" });
    });
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-3">
        <p className="text-sm font-bold text-ink-600">Contact details{hasAccount ? " (in addition to their account)" : ""}</p>
        <TextField label="Name" value={name} onChange={setName} autoComplete="off" isDisabled={!canEdit} />
        <TextField label="Email" type="email" value={email} onChange={setEmail} autoComplete="off" isDisabled={!canEdit} />
        <SearchSelect label="Nationality" placeholder="Pick nationality" searchPlaceholder="Search nationalities" sections={NAT} value={nationality} onChange={setNationality} />
        {canEdit ? (
          <Button variant="secondary" isPending={saving} isDisabled={!dirty} onPress={save}>
            Save contact details
          </Button>
        ) : null}
      </div>

      <div className="border-t border-ink-100 pt-4">
        <p className="text-sm font-bold text-ink-600">Tracking link</p>
        <p className="mt-1 text-sm text-ink-600">A private page where the customer sees status, updates and messages, and can send files. No account needed.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="primary" size="sm" isPending={loading} onPress={copy}>
            <Copy aria-hidden className="size-4" /> Copy link
          </Button>
          {canEdit ? (
            <Button variant="secondary" size="sm" isPending={sending} onPress={email_} isDisabled={!email && !hasAccount}>
              <Mail aria-hidden className="size-4" /> Email it
            </Button>
          ) : null}
          {link ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-pill px-3 text-sm font-bold text-sky-700 hover:bg-sky-50">
              <ExternalLink aria-hidden className="size-4" /> Open
            </a>
          ) : null}
        </div>
        {link ? <p className="mt-2 select-all break-all rounded-md bg-sky-50 px-3 py-2 font-data text-sm text-sky-900">{link}</p> : null}
      </div>
    </div>
  );
}
