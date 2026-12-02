"use client";

import { useState, useTransition } from "react";
import { parsePhoneNumberFromString } from "libphonenumber-js/min";
import { Button, PhoneField, SearchSelect, TextField, useToast, type PhoneValue } from "@vizamore/ui";
import { updateProfile } from "@/lib/actions/account";
import { nationalitySections } from "@/lib/options";
import { useLang, useTr } from "@/i18n/client";
import { msg } from "@/i18n/data";

export function ProfileForm({
  email,
  initial,
}: {
  email: string;
  initial: { name: string; nationality: string; phone: string };
  nationalityLabel: string;
}) {
  const toast = useToast();
  const t = useTr();
  const lang = useLang();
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
        setErrors(Object.fromEntries(Object.entries(res.errors).map(([k, v]) => [k, msg(v, lang)])));
        return;
      }
      setErrors({});
      toast({ tone: "success", message: t("Profile saved.", "تم حفظ بياناتك.") });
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
      <h2 className="text-xl font-extrabold">{t("Your details", "بياناتك")}</h2>
      <div>
        <span className="block text-sm font-semibold">{t("Email", "البريد الإلكتروني")}</span>
        <p dir="ltr" className="mt-1 break-all text-start text-ink-700">{email}</p>
      </div>
      <TextField label={t("Full name", "الاسم الكامل")} value={name} onChange={setName} error={errors.name} autoComplete="name" />
      <SearchSelect label={t("Nationality", "الجنسية")} placeholder={t("Pick your nationality", "اختر جنسيتك")} sections={nationalitySections(lang)} value={nationality} onChange={setNationality} error={errors.nationality} />
      <PhoneField label={t("Phone", "الهاتف")} value={phone} onChange={setPhone} error={errors.phone} />
      <Button type="submit" variant="primary" isPending={pending}>
        {t("Save details", "احفظ البيانات")}
      </Button>
    </form>
  );
}
