"use client";

import { useState, useTransition } from "react";
import { Button, Switch, TextField, useToast } from "@vizamore/ui";
import { savePortalSettings } from "@/lib/actions/admin";

export function PortalSettingsForm({ initial }: { initial: { alertEmail: string; roundRobin: boolean; notifyCustomerOnStatus: boolean } }) {
  const toast = useToast();
  const [v, setV] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <form
      className="card grid max-w-2xl gap-6 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await savePortalSettings(v);
          toast({ tone: r.ok ? "success" : "error", message: r.message });
        });
      }}
    >
      <TextField
        label="Send new-lead alerts to"
        type="email"
        value={v.alertEmail}
        onChange={(s) => setV({ ...v, alertEmail: s })}
        help="A shared inbox such as sales@vizamore.com. Leave empty to turn alerts off."
      />
      <div className="grid gap-2">
        <Switch isSelected={v.roundRobin} onChange={(b) => setV({ ...v, roundRobin: b })}>
          Share new leads out automatically
        </Switch>
        <p className="pl-[3.75rem] text-sm text-ink-600">
          Each new enquiry goes to the next active consultant in the matching team (Visa desk for visas and insurance, Holidays desk for tours, flights and hotels). Off means leads wait in the unassigned queue.
        </p>
      </div>
      <div className="grid gap-2">
        <Switch isSelected={v.notifyCustomerOnStatus} onChange={(b) => setV({ ...v, notifyCustomerOnStatus: b })}>
          Email customers when their enquiry status changes
        </Switch>
        <p className="pl-[3.75rem] text-sm text-ink-600">Only for customers with an account. Staff can still untick it per change.</p>
      </div>
      <div>
        <Button type="submit" variant="primary" isPending={pending}>
          Save settings
        </Button>
      </div>
    </form>
  );
}
