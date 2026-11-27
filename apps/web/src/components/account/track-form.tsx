"use client";

import { useState, useTransition } from "react";
import { Button, PhoneField, TextField, useToast, type PhoneValue } from "@vizamore/ui";
import { Search, Ticket } from "@vizamore/ui/icons";
import { findEnquiry } from "@/lib/actions/track";

/** Reference + phone number, the two things every enquirer has. */
export function TrackForm({ bare = false }: { bare?: boolean } = {}) {
  const toast = useToast();
  const [ref, setRef] = useState("");
  const [phone, setPhone] = useState<PhoneValue>({ country: "AE", number: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  function submit() {
    start(async () => {
      const res = await findEnquiry({ ref, phone });
      // On a match the action redirects; we only get here when it didn't.
      if (res && !res.ok) {
        setErrors(res.errors ?? {});
        if (res.message) toast({ tone: "error", message: res.message });
      }
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className={bare ? "" : "glass glass-strong rounded-xl p-5 sm:p-7"}
    >
      <div className="divide-y divide-ink-200/80 rounded-lg bg-white/70 px-1 shadow-[inset_0_0_0_1px_rgba(10,30,43,0.06)]">
        <TextField
          appearance="cell"
          icon={<Ticket />}
          label="Reference"
          placeholder="VZ-26-00042"
          value={ref}
          onChange={(v) => {
            setRef(v.toUpperCase());
            setErrors({});
          }}
          error={errors.ref}
          autoComplete="off"
        />
        <PhoneField appearance="cell" value={phone} onChange={(v) => { setPhone(v); setErrors({}); }} error={errors.phone} />
      </div>
      <Button type="submit" variant="primary" size="lg" isPending={pending} className="mt-5 w-full">
        <Search aria-hidden className="size-5" /> Find my enquiry
      </Button>
    </form>
  );
}
