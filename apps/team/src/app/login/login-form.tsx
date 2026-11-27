"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button, ErrorText, TextField } from "@vizamore/ui";
import { login } from "@/lib/actions/session";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  return (
    <form
      className="mt-8 grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        setError(undefined);
        start(async () => {
          const res = await login({ email, password });
          if (!res.ok) {
            setError(res.message);
            return;
          }
          router.replace("/");
          router.refresh();
        });
      }}
    >
      <TextField label="Work email" type="email" inputMode="email" autoComplete="username" value={email} onChange={setEmail} autoFocus />
      <div className="relative">
        <TextField label="Password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={setPassword} />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute bottom-1 right-1 grid size-10 place-items-center rounded-full text-ink-600 hover:bg-ink-100"
        >
          {show ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
        </button>
      </div>
      <ErrorText>{error}</ErrorText>
      <Button type="submit" variant="primary" size="lg" isPending={pending}>
        Sign in
      </Button>
      <p className="text-sm text-ink-600">Forgot your password? Ask an admin to reset it from People.</p>
    </form>
  );
}
