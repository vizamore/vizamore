"use client";

import { useState, useTransition } from "react";
import { parsePhoneNumberFromString } from "libphonenumber-js/min";
import { Button, PhoneField, SearchSelect, TextField, useToast, type PhoneValue } from "@vizamore/ui";
import { updateProfile } from "@/lib/actions/account";
import { nationalitySections } from "@/lib/options";

export function ProfileForm({
  email,
  initial,
}: {
  email: string;
  initial: { name: string; nationality: string; phone: string };
  nationalityLabel: string;
}) {
  const toast = useToast();
  const parsed = initial.phone ? parsePhoneNumberFromString(initial.phone) : undefined;
  const [name, setName] = useState(initial.name);
  const [nationality, setNationality] = useState<string | null>(initial.nationality);
  const [phone, setPhone] = useState<PhoneValue>({ country: parsed?.country ?? "AE", number: parsed ? parsed.formatNational() : "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  function save() {
    start(async () => {
      const res = await updateProfile({ name, nationality, phone });
      if (!res.ok) {
        setErrors(res.errors);
        return;
      }
      setErrors({});
      toast({ tone: "success", message: "Profile saved." });
    });
  }

  return (
    <form
      className="glass grid gap-4 rounded-xl p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <h2 className="text-xl font-extrabold">Your details</h2>
      <div>
        <span className="block text-sm font-semibold">Email</span>
        <p className="mt-1 break-all text-ink-700">{email}</p>
      </div>
      <TextField label="Full name" value={name} onChange={setName} error={errors.name} autoComplete="name" />
      <SearchSelect label="Nationality" placeholder="Pick your nationality" sections={nationalitySections} value={nationality} onChange={setNationality} error={errors.nationality} />
      <PhoneField label="Phone" value={phone} onChange={setPhone} error={errors.phone} />
      <Button type="submit" variant="primary" isPending={pending}>
        Save details
      </Button>
    </form>
  );
}
