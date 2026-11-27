"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash } from "lucide-react";
import { Button, NativeSelect, TextField, useToast } from "@vizamore/ui";
import { deleteDepartment, deleteTeam, saveDepartment, saveTeam } from "@/lib/actions/people";

type Team = { id: string; name: string; leadId: string | null; count: number };
type Dept = { id: string; name: string; headId: string | null; count: number; teams: Team[] };
type Person = { id: string; name: string; departmentId: string | null };

export function DepartmentsEditor({ departments, people }: { departments: Dept[]; people: Person[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [newDept, setNewDept] = useState("");
  const run = (p: Promise<{ ok: boolean; message: string }>, after?: () => void) =>
    start(async () => {
      const r = await p;
      toast({ tone: r.ok ? "success" : "error", message: r.message });
      if (r.ok) {
        after?.();
        router.refresh();
      }
    });

  return (
    <div className="grid gap-6">
      {departments.map((d) => (
        <DeptCard key={d.id} d={d} people={people} pending={pending} run={run} />
      ))}
      <form
        className="card flex flex-wrap items-end gap-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(saveDepartment(null, { name: newDept }), () => setNewDept(""));
        }}
      >
        <TextField label="New department" value={newDept} onChange={setNewDept} className="min-w-64 flex-1" />
        <Button type="submit" variant="primary" isPending={pending} isDisabled={newDept.trim().length < 2}>
          <Plus aria-hidden className="size-4" /> Add department
        </Button>
      </form>
    </div>
  );
}

function DeptCard({ d, people, pending, run }: { d: Dept; people: Person[]; pending: boolean; run: (p: Promise<{ ok: boolean; message: string }>, after?: () => void) => void }) {
  const [name, setName] = useState(d.name);
  const [head, setHead] = useState(d.headId ?? "");
  const [teamName, setTeamName] = useState("");
  const members = people.filter((p) => p.departmentId === d.id);
  const options = [{ value: "", label: "Nobody" }, ...(members.length ? members : people).map((p) => ({ value: p.id, label: p.name }))];
  return (
    <section className="card p-5 sm:p-6">
      <div className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto_auto]">
        <TextField label="Department" value={name} onChange={setName} />
        <NativeSelect label="Head of department" value={head} onChange={setHead} options={options} />
        <Button variant="secondary" isPending={pending} isDisabled={name === d.name && head === (d.headId ?? "")} onPress={() => run(saveDepartment(d.id, { name, headId: head || null }))}>
          Save
        </Button>
        <Button variant="ghost" className="text-error hover:bg-error-bg" aria-label={`Delete ${d.name}`} onPress={() => run(deleteDepartment(d.id))}>
          <Trash aria-hidden className="size-4" />
        </Button>
      </div>
      <p className="mt-2 text-sm text-ink-600">
        {d.count} {d.count === 1 ? "person" : "people"}
      </p>

      <div className="mt-5 border-t border-ink-100 pt-4">
        <h3 className="font-extrabold">Teams</h3>
        <ul className="mt-3 grid gap-3">
          {d.teams.map((t) => (
            <TeamRow key={t.id} t={t} options={options} pending={pending} run={run} />
          ))}
        </ul>
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(saveTeam(null, { departmentId: d.id, name: teamName }), () => setTeamName(""));
          }}
        >
          <TextField label="New team" value={teamName} onChange={setTeamName} className="min-w-56 flex-1" />
          <Button type="submit" variant="secondary" isPending={pending} isDisabled={teamName.trim().length < 2}>
            <Plus aria-hidden className="size-4" /> Add team
          </Button>
        </form>
      </div>
    </section>
  );
}

function TeamRow({ t, options, pending, run }: { t: Team; options: { value: string; label: string }[]; pending: boolean; run: (p: Promise<{ ok: boolean; message: string }>) => void }) {
  const [name, setName] = useState(t.name);
  const [lead, setLead] = useState(t.leadId ?? "");
  return (
    <li className="grid items-end gap-2 rounded-lg bg-ink-50 p-3 md:grid-cols-[1fr_1fr_auto_auto]">
      <TextField label="Team name" value={name} onChange={setName} />
      <NativeSelect label="Team lead" value={lead} onChange={setLead} options={options} />
      <Button variant="secondary" size="sm" isPending={pending} isDisabled={name === t.name && lead === (t.leadId ?? "")} onPress={() => run(saveTeam(t.id, { departmentId: "", name, leadId: lead || null }))}>
        Save
      </Button>
      <Button variant="ghost" size="sm" className="text-error hover:bg-error-bg" aria-label={`Delete team ${t.name}`} onPress={() => run(deleteTeam(t.id))}>
        <Trash aria-hidden className="size-4" />
      </Button>
      <p className="text-sm text-ink-600 md:col-span-4">
        {t.count} {t.count === 1 ? "member" : "members"}
      </p>
    </li>
  );
}
