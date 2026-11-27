"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Trash, UserMinus } from "lucide-react";
import { Button, Checkbox, GlassDialog, NativeSelect, Switch, TextField, useToast } from "@vizamore/ui";
import { deleteEmployee, offboardEmployee, resetStaffPassword, saveEmployee } from "@/lib/actions/people";
import { SecretReveal } from "@/components/secret-reveal";

type Opt = { id: string; name: string };
export type EmployeeInitial = {
  name: string; email: string; personalEmail: string; phone: string; title: string; departmentId: string; teamId: string; managerId: string;
  joinedAt: string; portalAccess: boolean; roleId: string; mailboxAddress: string | null; status: "ACTIVE" | "LEFT";
};

export function EmployeeForm({
  id,
  initial,
  departments,
  teams,
  roles,
  managers,
  canMail,
  mailDomain,
}: {
  id: string | null;
  initial: EmployeeInitial;
  departments: Opt[];
  teams: (Opt & { departmentId: string })[];
  roles: (Opt & { key: string })[];
  managers: Opt[];
  canMail: boolean;
  mailDomain: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState(initial);
  const [createMailbox, setCreateMailbox] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [secrets, setSecrets] = useState<{ password?: string; mailboxPassword?: string } | null>(null);
  const [leave, setLeave] = useState(false);
  const [disableMailbox, setDisableMailbox] = useState(true);
  const [pending, start] = useTransition();
  const set = (p: Partial<EmployeeInitial>) => setV((x) => ({ ...x, ...p }));
  const deptTeams = useMemo(() => teams.filter((t) => t.departmentId === v.departmentId), [teams, v.departmentId]);
  const ownDomain = v.email.trim().toLowerCase().endsWith("@" + mailDomain);

  function save() {
    start(async () => {
      const r = await saveEmployee(id, { ...v, createMailbox });
      if (!r.ok) {
        setErrors(r.errors ?? {});
        toast({ tone: "error", message: r.message });
        return;
      }
      setErrors({});
      toast({ tone: "success", message: r.message });
      if (r.password || r.mailboxPassword) setSecrets({ password: r.password, mailboxPassword: r.mailboxPassword });
      else if (!id) router.replace(`/people/${r.id}`);
      else router.refresh();
      if (!id && r.id && (r.password || r.mailboxPassword)) window.history.replaceState(null, "", `/people/${r.id}`);
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="grid content-start gap-6">
        <section className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="text-lg font-extrabold sm:col-span-2">Person</h2>
          <TextField label="Full name" value={v.name} onChange={(s) => set({ name: s })} error={errors.name} autoComplete="off" />
          <TextField label="Job title" value={v.title} onChange={(s) => set({ title: s })} />
          <TextField label="Work email" type="email" value={v.email} onChange={(s) => set({ email: s })} error={errors.email} help="Also their portal sign-in." autoComplete="off" />
          <TextField label="Personal email (optional)" type="email" value={v.personalEmail} onChange={(s) => set({ personalEmail: s })} error={errors.personalEmail} />
          <TextField label="Phone" type="tel" value={v.phone} onChange={(s) => set({ phone: s })} help="Used in their email signature." />
          <TextField label="Joined on" type="text" placeholder="2026-11-27" value={v.joinedAt} onChange={(s) => set({ joinedAt: s })} help="YYYY-MM-DD" />
        </section>

        <section className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="text-lg font-extrabold sm:col-span-2">Where they sit</h2>
          <NativeSelect label="Department" value={v.departmentId} onChange={(s) => set({ departmentId: s, teamId: "" })} options={[{ value: "", label: "No department" }, ...departments.map((d) => ({ value: d.id, label: d.name }))]} />
          <NativeSelect
            label="Team"
            value={v.teamId}
            onChange={(s) => set({ teamId: s })}
            error={errors.teamId}
            options={[{ value: "", label: deptTeams.length ? "No team" : "No teams in this department" }, ...deptTeams.map((t) => ({ value: t.id, label: t.name }))]}
          />
          <NativeSelect label="Reports to" value={v.managerId} onChange={(s) => set({ managerId: s })} options={[{ value: "", label: "Nobody" }, ...managers.filter((m) => m.id !== id).map((m) => ({ value: m.id, label: m.name }))]} />
        </section>
      </div>

      <div className="grid content-start gap-6">
        <section className="card grid gap-4 p-5">
          <h2 className="text-lg font-extrabold">Portal access</h2>
          <Switch isSelected={v.portalAccess} onChange={(b) => set({ portalAccess: b })} isDisabled={v.status === "LEFT"}>
            Can sign in to team.vizamore.com
          </Switch>
          {v.portalAccess ? (
            <NativeSelect label="Role" value={v.roleId} onChange={(s) => set({ roleId: s })} error={errors.roleId} options={[{ value: "", label: "Pick a role" }, ...roles.map((r) => ({ value: r.id, label: r.name }))]} />
          ) : null}
          {v.portalAccess && !id ? <p className="text-sm text-ink-600">We&apos;ll create a first password and show it once.</p> : null}
        </section>

        {canMail ? (
          <section className="card grid gap-3 p-5">
            <h2 className="text-lg font-extrabold">Mailbox</h2>
            {v.mailboxAddress ? (
              <a href={`/mail/${encodeURIComponent(v.mailboxAddress)}`} className="font-bold text-sky-700 hover:underline">
                {v.mailboxAddress}
              </a>
            ) : (
              <>
                <Checkbox isSelected={createMailbox} onChange={setCreateMailbox}>
                  Create {ownDomain ? <strong>{v.email.trim().toLowerCase()}</strong> : `a @${mailDomain} mailbox`} on save
                </Checkbox>
                {createMailbox && !ownDomain ? <p className="text-sm text-warning">Use a @{mailDomain} work email to create a mailbox.</p> : null}
              </>
            )}
          </section>
        ) : null}

        {secrets ? (
          <section className="grid gap-3">
            {secrets.password ? <SecretReveal label="First portal password" value={secrets.password} /> : null}
            {secrets.mailboxPassword ? <SecretReveal label="First mailbox password" value={secrets.mailboxPassword} /> : null}
          </section>
        ) : null}

        <Button variant="primary" size="lg" isPending={pending} onPress={save}>
          {id ? "Save changes" : "Add person"}
        </Button>

        {id ? (
          <section className="card grid gap-2 p-5">
            {v.portalAccess && v.status === "ACTIVE" ? (
              <Button
                variant="secondary"
                isPending={pending}
                onPress={() =>
                  start(async () => {
                    const r = await resetStaffPassword(id);
                    toast({ tone: r.ok ? "success" : "error", message: r.message });
                    if (r.ok && r.password) setSecrets({ password: r.password });
                  })
                }
              >
                <KeyRound aria-hidden className="size-4" /> Reset portal password
              </Button>
            ) : null}
            {v.status === "ACTIVE" ? (
              <Button variant="ghost" className="text-error hover:bg-error-bg" onPress={() => setLeave(true)}>
                <UserMinus aria-hidden className="size-4" /> Mark as left
              </Button>
            ) : (
              <Button
                variant="ghost"
                className="text-error hover:bg-error-bg"
                isPending={pending}
                onPress={() => start(async () => { const r = await deleteEmployee(id); toast({ tone: r.ok ? "success" : "error", message: r.message }); if (r.ok) router.replace("/people?tab=left"); })}
              >
                <Trash aria-hidden className="size-4" /> Delete record permanently
              </Button>
            )}
          </section>
        ) : null}
      </div>

      {id ? (
        <GlassDialog isOpen={leave} onOpenChange={setLeave} title={`Mark ${v.name} as left?`} size="sm">
          <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-700">
            <li>Portal access ends and they&apos;re signed out everywhere.</li>
            <li>Their open leads go back to the unassigned queue.</li>
            <li>They stop being a team lead or department head.</li>
          </ul>
          {v.mailboxAddress && canMail ? (
            <Checkbox className="mt-4" isSelected={disableMailbox} onChange={setDisableMailbox}>
              Disable their mailbox too ({v.mailboxAddress})
            </Checkbox>
          ) : null}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onPress={() => setLeave(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isPending={pending}
              onPress={() =>
                start(async () => {
                  const r = await offboardEmployee(id, { disableMailbox });
                  toast({ tone: r.ok ? "success" : "error", message: r.message });
                  if (r.ok) {
                    setLeave(false);
                    router.refresh();
                  }
                })
              }
            >
              Mark as left
            </Button>
          </div>
        </GlassDialog>
      ) : null}
    </div>
  );
}
