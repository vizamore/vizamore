"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Trash, X } from "lucide-react";
import { Button, GlassDialog, NativeSelect, Switch, TextField, useToast } from "@vizamore/ui";
import { addAliasAction, deleteMailboxAction, removeAliasAction, resetMailboxPasswordAction, updateMailboxAction } from "@/lib/actions/mail";
import { SecretReveal } from "@/components/secret-reveal";

export function MailboxControls({ address, name, quotaMB, active, aliases }: { address: string; name: string; quotaMB: number; active: boolean; aliases: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const [n, setN] = useState(name);
  const [q, setQ] = useState(String(quotaMB));
  const [alias, setAlias] = useState("");
  const [aliasError, setAliasError] = useState<string>();
  const [password, setPassword] = useState<string | null>(null);
  const [del, setDel] = useState(false);
  const [typed, setTyped] = useState("");
  const [pending, start] = useTransition();
  const after = (r: { ok: boolean; message: string }) => {
    toast({ tone: r.ok ? "success" : "error", message: r.message });
    if (r.ok) router.refresh();
  };

  return (
    <>
      <section className="card grid gap-4 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">Settings</h2>
        <TextField label="Display name" value={n} onChange={setN} />
        <NativeSelect
          label="Storage"
          value={q}
          onChange={setQ}
          options={Array.from(new Set(["1024", "2048", "5120", "10240", "0", String(quotaMB)])).map((v) => ({ value: v, label: v === "0" ? "Unlimited" : Number(v) >= 1024 ? `${Number(v) / 1024} GB` : `${v} MB` }))}
        />
        <Button variant="primary" isPending={pending} onPress={() => start(async () => after(await updateMailboxAction(address, { name: n, quotaMB: Number(q) })))}>
          Save
        </Button>
        <div className="border-t border-ink-100 pt-4">
          <Switch isSelected={active} onChange={(v) => start(async () => after(await updateMailboxAction(address, { active: v })))}>
            {active ? "Mailbox is active" : "Mailbox is disabled"}
          </Switch>
        </div>
      </section>

      <section className="card grid gap-3 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">Other addresses</h2>
        <p className="text-ink-600">Mail sent to these also lands in this mailbox.</p>
        {aliases.length ? (
          <ul className="flex flex-wrap gap-2">
            {aliases.map((a) => (
              <li key={a} className="inline-flex h-9 items-center gap-1 rounded-pill bg-sky-100 pl-3 pr-1 text-sm font-semibold text-sky-900">
                {a}
                <button type="button" aria-label={`Remove ${a}`} onClick={() => start(async () => after(await removeAliasAction(address, a)))} className="grid size-7 place-items-center rounded-full hover:bg-sky-200">
                  <X aria-hidden className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await addAliasAction(address, alias);
              if (!r.ok) setAliasError(r.message);
              else {
                setAlias("");
                setAliasError(undefined);
              }
              after(r);
            });
          }}
        >
          <TextField label="Add an address" value={alias} onChange={(v) => { setAlias(v); setAliasError(undefined); }} help={`${alias || "sales"}@${address.split("@")[1]}`} error={aliasError} className="flex-1" />
          <Button type="submit" variant="secondary" isPending={pending} className="mb-7">
            Add
          </Button>
        </form>
      </section>

      <section className="card grid gap-3 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">Access</h2>
        {password ? <SecretReveal label="New password" value={password} /> : null}
        <Button
          variant="secondary"
          isPending={pending}
          onPress={() =>
            start(async () => {
              const r = await resetMailboxPasswordAction(address);
              if (r.ok && r.password) setPassword(r.password);
              toast({ tone: r.ok ? "success" : "error", message: r.message });
            })
          }
        >
          <KeyRound aria-hidden className="size-4" /> Reset password
        </Button>
        <Button variant="ghost" className="text-error hover:bg-error-bg" onPress={() => setDel(true)}>
          <Trash aria-hidden className="size-4" /> Delete mailbox
        </Button>
      </section>

      <GlassDialog isOpen={del} onOpenChange={setDel} title="Delete this mailbox?" size="sm">
        <p className="mt-3 text-ink-700">
          <strong>{address}</strong> stops receiving mail and can&apos;t sign in. Its messages stay on the server for 30 days, then iRedMail removes them.
        </p>
        <TextField className="mt-4" label="Type the address to confirm" value={typed} onChange={setTyped} autoComplete="off" />
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onPress={() => setDel(false)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            isPending={pending}
            isDisabled={typed.trim().toLowerCase() !== address}
            onPress={() =>
              start(async () => {
                const r = await deleteMailboxAction(address, typed);
                toast({ tone: r.ok ? "success" : "error", message: r.message });
                if (r.ok) router.replace("/mail");
              })
            }
          >
            Delete mailbox
          </Button>
        </div>
      </GlassDialog>
    </>
  );
}
