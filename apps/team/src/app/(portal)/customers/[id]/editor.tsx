"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { COUNTRIES } from "@vizamore/core";
import { Button, SearchSelect, TextArea, TextField, useToast } from "@vizamore/ui";
import { updateCustomer } from "@/lib/actions/customers";

const NAT = [{ id: "n", options: COUNTRIES.filter((c) => c.nationality).map((c) => ({ value: c.code, label: c.nationality!, sublabel: c.name, flag: c.code })).sort((a, b) => a.label.localeCompare(b.label)) }];

export function CustomerEditor({ id, initial }: { id: string; initial: { name: string; nationality: string; notes: string } }) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(initial.name);
  const [nationality, setNationality] = useState<string | null>(initial.nationality);
  const [notes, setNotes] = useState(initial.notes);
  const [pending, start] = useTransition();
  return (
    <form
      className="card grid gap-4 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await updateCustomer(id, { name, nationality: nationality ?? "", notes });
          toast({ tone: r.ok ? "success" : "error", message: r.message ?? "" });
          if (r.ok) router.refresh();
        });
      }}
    >
      <h2 className="text-lg font-extrabold">Edit customer</h2>
      <TextField label="Full name" value={name} onChange={setName} />
      <SearchSelect label="Nationality" placeholder="Pick nationality" sections={NAT} value={nationality} onChange={setNationality} />
      <TextArea label="Staff notes" help="Never shown to the customer." value={notes} onChange={setNotes} rows={4} maxLength={2000} />
      <Button type="submit" variant="primary" isPending={pending}>
        Save
      </Button>
    </form>
  );
}
