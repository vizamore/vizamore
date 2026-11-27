"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, ErrorText, TextField, useToast } from "@vizamore/ui";
import { changeOwnPassword } from "@/lib/actions/session";

export function PasswordForm({ first }: { first: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  return (
    <form
      className="card grid gap-4 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await changeOwnPassword({ current, next, confirm });
          if (!r.ok) {
            setErrors(r.errors);
            return;
          }
          setErrors({});
          setCurrent("");
          setNext("");
          setConfirm("");
          toast({ tone: "success", message: "Password changed. Other devices have been signed out." });
          if (first) router.replace("/");
          router.refresh();
        });
      }}
    >
      <h2 className="text-lg font-extrabold">Portal password</h2>
      <input type="text" autoComplete="username" className="sr-only" tabIndex={-1} aria-hidden readOnly value="" />
      <TextField label={first ? "One-time password" : "Current password"} type="password" autoComplete="current-password" value={current} onChange={setCurrent} error={errors.current} />
      <TextField label="New password" type="password" autoComplete="new-password" value={next} onChange={setNext} error={errors.next} help="At least 10 characters, with letters and a number." />
      <TextField label="New password again" type="password" autoComplete="new-password" value={confirm} onChange={setConfirm} error={errors.confirm} />
      <ErrorText>{errors.form}</ErrorText>
      <Button type="submit" variant="primary" isPending={pending}>
        Change password
      </Button>
    </form>
  );
}
