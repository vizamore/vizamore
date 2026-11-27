"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { mailLocalPartError, slugify } from "@vizamore/core";
import { Button, GlassDialog, NativeSelect, TextField, useToast } from "@vizamore/ui";
import { createMailboxAction } from "@/lib/actions/mail";
import { SecretReveal } from "@/components/secret-reveal";

export function NewMailbox({ domain, people }: { domain: string; people: { id: string; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [local, setLocal] = useState("");
  const [name, setName] = useState("");
  const [quota, setQuota] = useState("2048");
  const [person, setPerson] = useState("");
  const [error, setError] = useState<string>();
  const [created, setCreated] = useState<{ address: string; password: string } | null>(null);
  const [pending, start] = useTransition();

  function reset() {
    setLocal("");
    setName("");
    setPerson("");
    setQuota("2048");
    setError(undefined);
    setCreated(null);
  }

  return (
    <>
      <Button variant="primary" onPress={() => { reset(); setOpen(true); }}>
        <Plus aria-hidden className="size-4" /> New mailbox
      </Button>
      <GlassDialog isOpen={open} onOpenChange={(o) => { setOpen(o); if (!o && created) router.refresh(); }} title={created ? "Mailbox created" : "New mailbox"}>
        {created ? (
          <div className="mt-4 grid gap-4">
            <p className="text-ink-700">
              <strong className="text-deep">{created.address}</strong> can sign in to webmail now.
            </p>
            <SecretReveal label="First password" value={created.password} />
            <Button variant="primary" onPress={() => setOpen(false)}>
              Done
            </Button>
          </div>
        ) : (
          <form
            className="mt-4 grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const err = mailLocalPartError(local.trim().toLowerCase());
              if (err) {
                setError(err);
                return;
              }
              start(async () => {
                const r = await createMailboxAction({ local: local.trim().toLowerCase(), name: name.trim() || local, quotaMB: Number(quota), employeeId: person || null });
                if (!r.ok) {
                  setError(r.message);
                  return;
                }
                toast({ tone: "success", message: r.message });
                setCreated({ address: r.address!, password: r.password! });
              });
            }}
          >
            {people.length ? (
              <NativeSelect
                label="For a person (optional)"
                value={person}
                onChange={(id) => {
                  setPerson(id);
                  const p = people.find((x) => x.id === id);
                  if (p) {
                    setName(p.name);
                    if (!local) setLocal(slugify(p.name.split(" ")[0] ?? "").replace(/-/g, ""));
                  }
                }}
                options={[{ value: "", label: "Not linked (shared mailbox)" }, ...people.map((p) => ({ value: p.id, label: p.name }))]}
              />
            ) : null}
            <div>
              <TextField label="Address" value={local} onChange={(v) => { setLocal(v); setError(undefined); }} error={error} help={`${local || "name"}@${domain}`} autoComplete="off" />
            </div>
            <TextField label="Display name" value={name} onChange={setName} help="Shown as the sender name." />
            <NativeSelect
              label="Storage"
              value={quota}
              onChange={setQuota}
              options={[
                { value: "1024", label: "1 GB" },
                { value: "2048", label: "2 GB" },
                { value: "5120", label: "5 GB" },
                { value: "10240", label: "10 GB" },
                { value: "0", label: "Unlimited" },
              ]}
            />
            <p className="text-sm text-ink-600">We generate the first password and show it once.</p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onPress={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isPending={pending}>
                Create mailbox
              </Button>
            </div>
          </form>
        )}
      </GlassDialog>
    </>
  );
}
