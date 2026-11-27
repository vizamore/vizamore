"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { NativeSelect, Spinner, useToast } from "@vizamore/ui";
import { setApplicationStatus } from "@/lib/actions/careers";

const STAGES = [
  { value: "NEW", label: "New" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "SHORTLISTED", label: "Shortlisted" },
  { value: "REJECTED", label: "Not progressing" },
  { value: "HIRED", label: "Hired" },
];

export function ApplicationStatus({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [value, setValue] = useState(status);
  return (
    <span className="inline-flex items-center gap-2">
      <NativeSelect
        label="Stage"
        hideLabel
        size="sm"
        className="w-44"
        value={value}
        isDisabled={pending}
        options={STAGES}
        onChange={(next) => {
          setValue(next);
          start(async () => {
            const r = await setApplicationStatus(id, next);
            toast({ tone: r.ok ? "success" : "error", message: r.message });
            router.refresh();
          });
        }}
      />
      {pending ? <Spinner className="size-4 text-sky-600" /> : null}
    </span>
  );
}
