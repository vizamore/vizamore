"use client";

import { Fragment, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, Plus, Trash } from "lucide-react";
import { Button, NativeSelect, TextField, cn, useToast } from "@vizamore/ui";
import { createRole, deleteRole, saveRolePermissions } from "@/lib/actions/admin";

type Perm = { key: string; group: string; label: string };
type Role = { id: string; key: string; name: string; description: string | null; system: boolean; people: number; permissions: string[] };

/** Permission matrix (CRM Template UX): roles across, permissions down. */
export function RolesMatrix({ permissions, roles }: { permissions: Perm[]; roles: Role[] }) {
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraft] = useState<Record<string, Set<string>>>(() => Object.fromEntries(roles.map((r) => [r.id, new Set(r.permissions)])));
  const [pending, start] = useTransition();
  const [newName, setNewName] = useState("");
  const [copyFrom, setCopyFrom] = useState("");
  const groups = useMemo(() => Array.from(new Set(permissions.map((p) => p.group))), [permissions]);
  const dirty = (r: Role) => {
    const d = draft[r.id]!;
    return d.size !== r.permissions.length || r.permissions.some((p) => !d.has(p));
  };

  // Lead visibility is one choice: all, team or own.
  function toggle(roleId: string, key: string) {
    setDraft((all) => {
      const next = new Set(all[roleId]);
      if (next.has(key)) next.delete(key);
      else {
        if (key.startsWith("leads.view.")) ["leads.view.all", "leads.view.team", "leads.view.own"].forEach((k) => next.delete(k));
        next.add(key);
      }
      return { ...all, [roleId]: next };
    });
  }

  const done = (r: { ok: boolean; message: string }) => {
    toast({ tone: r.ok ? "success" : "error", message: r.message });
    if (r.ok) router.refresh();
  };

  return (
    <div className="grid gap-6">
      <div className="card overflow-hidden">
        <div className="max-h-[70vh] overflow-auto">
          <table className="table-vz min-w-[900px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-[2] min-w-64 bg-ink-50">Permission</th>
                {roles.map((r) => (
                  <th key={r.id} className="text-center">
                    <span className="block">{r.name}</span>
                    <span className="block font-data text-xs font-semibold text-ink-500">{r.people} people</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <Fragment key={g}>
                  <tr>
                    <td colSpan={roles.length + 1} className="bg-sky-50 py-2 text-sm font-extrabold text-sky-900">
                      {g}
                    </td>
                  </tr>
                  {permissions
                    .filter((p) => p.group === g)
                    .map((p) => (
                      <tr key={p.key}>
                        <td className="sticky left-0 z-[1] bg-white">
                          <span className="block font-semibold">{p.label}</span>
                          <span className="font-data text-xs text-ink-500">{p.key}</span>
                        </td>
                        {roles.map((r) => {
                          const on = r.key === "superadmin" || draft[r.id]!.has(p.key);
                          return (
                            <td key={r.id} className="text-center">
                              <input
                                type="checkbox"
                                checked={on}
                                disabled={r.key === "superadmin"}
                                onChange={() => toggle(r.id, p.key)}
                                aria-label={`${r.name}: ${p.label}`}
                                className="size-5 accent-sky-600 disabled:opacity-60"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                </Fragment>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="sticky left-0 bg-white" />
                {roles.map((r) => (
                  <td key={r.id} className="text-center">
                    {r.key === "superadmin" ? (
                      <span className="inline-flex items-center gap-1 text-sm text-ink-600">
                        <Lock aria-hidden className="size-3.5" /> Fixed
                      </span>
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <Button size="sm" variant={dirty(r) ? "primary" : "ghost"} isDisabled={!dirty(r)} isPending={pending} onPress={() => start(async () => done(await saveRolePermissions(r.id, Array.from(draft[r.id]!))))}>
                          Save
                        </Button>
                        {!r.system ? (
                          <button type="button" className="inline-flex items-center gap-1 text-xs font-bold text-error" onClick={() => start(async () => done(await deleteRole(r.id)))}>
                            <Trash aria-hidden className="size-3" /> Delete
                          </button>
                        ) : null}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <form
        className={cn("card grid items-end gap-3 p-5 md:grid-cols-[1fr_1fr_auto]")}
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await createRole({ name: newName, copyFrom: copyFrom || undefined });
            done(r);
            if (r.ok) setNewName("");
          });
        }}
      >
        <TextField label="New role" value={newName} onChange={setNewName} placeholder="For example: Ticketing" />
        <NativeSelect label="Start from" value={copyFrom} onChange={setCopyFrom} options={[{ value: "", label: "Overview only" }, ...roles.filter((r) => r.key !== "superadmin").map((r) => ({ value: r.id, label: r.name }))]} />
        <Button type="submit" variant="secondary" isPending={pending} isDisabled={newName.trim().length < 2}>
          <Plus aria-hidden className="size-4" /> Create role
        </Button>
      </form>
    </div>
  );
}
