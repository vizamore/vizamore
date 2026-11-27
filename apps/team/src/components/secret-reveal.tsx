"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Shows a one-time password with a copy button. It is never shown again. */
export function SecretReveal({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-lg bg-deep p-4 text-snow">
      <p className="text-sm font-semibold text-ink-300">{label}</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <code className="break-all font-data text-xl font-semibold tracking-[0.02em]">{value}</code>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(value).catch(() => {});
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          }}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-pill bg-snow/10 px-3 text-sm font-bold hover:bg-snow/20"
        >
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-2 text-sm text-ink-300">This is the only time it&apos;s shown. Share it in person or by phone, not by email.</p>
    </div>
  );
}
