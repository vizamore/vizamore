"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, LockOpen } from "lucide-react";
import { WEBMAIL_DEFAULTS, WEBMAIL_FIELDS, renderSignature, type WebmailKey } from "@vizamore/core";
import { Button, NativeSelect, TextArea, TextField, cn, useToast } from "@vizamore/ui";
import { applySignaturesToAll, saveOrgWebmail, saveUserWebmail } from "@/lib/actions/mail";

type Values = Partial<Record<WebmailKey, string | number | boolean>>;

const toRaw = (v: unknown) => (v === undefined || v === null ? "" : String(v));
function coerce(key: WebmailKey, raw: string): string | number | boolean | undefined {
  if (raw === "") return undefined;
  const sample = WEBMAIL_DEFAULTS[key];
  if (typeof sample === "number") return Number(raw);
  if (typeof sample === "boolean") return raw === "true";
  return raw;
}

/**
 * Roundcube preferences. In "org" mode every key has a value and a lock (locked
 * keys go into Roundcube's dont_override). In "user" mode unlocked keys can be
 * overridden for one mailbox or left on the organisation default.
 */
export function WebmailForm(
  props:
    | { mode: "org"; values: Values; locked: WebmailKey[]; signatureTemplate: string }
    | { mode: "user"; address: string; values: Values; orgValues: Values; locked: WebmailKey[]; identityName: string; identitySignature: string },
) {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(WEBMAIL_FIELDS.map((f) => [f.key, toRaw(props.values[f.key])])));
  const [locked, setLocked] = useState<Set<WebmailKey>>(new Set(props.locked));
  const [template, setTemplate] = useState(props.mode === "org" ? props.signatureTemplate : "");
  const [idName, setIdName] = useState(props.mode === "user" ? props.identityName : "");
  const [idSig, setIdSig] = useState(props.mode === "user" ? props.identitySignature : "");
  const [pending, start] = useTransition();

  function save() {
    const settings: Record<string, unknown> = {};
    for (const f of WEBMAIL_FIELDS) {
      const v = coerce(f.key, values[f.key] ?? "");
      if (v !== undefined) settings[f.key] = v;
    }
    start(async () => {
      const r =
        props.mode === "org"
          ? await saveOrgWebmail({ settings, lockedKeys: Array.from(locked), signatureTemplate: template })
          : await saveUserWebmail(props.address, { settings, identityName: idName, identitySignature: idSig });
      toast({ tone: r.ok ? "success" : "error", message: r.message });
      if (r.ok) router.refresh();
    });
  }

  return (
    <div className="grid gap-6">
      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">{props.mode === "org" ? "Defaults for everyone" : "This mailbox"}</h2>
        <p className="mt-1 text-ink-600">
          {props.mode === "org"
            ? "Lock a setting to stop people changing it in webmail."
            : "Leave a setting on the organisation default unless this person needs something different. Locked settings come from the organisation."}
        </p>
        <div className="mt-5 grid gap-x-6 gap-y-4 md:grid-cols-2">
          {WEBMAIL_FIELDS.map((f) => {
            const isLocked = locked.has(f.key);
            const disabled = props.mode === "user" && isLocked;
            const orgDefault = props.mode === "user" ? toRaw(props.orgValues[f.key]) : "";
            const orgLabel = f.options?.find((o) => String(o.value) === orgDefault)?.label ?? orgDefault;
            return (
              <div key={f.key} className="min-w-0">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor={`wm-${f.key}`} className="text-sm font-semibold">
                    {f.label}
                  </label>
                  {props.mode === "org" ? (
                    <button
                      type="button"
                      aria-pressed={isLocked}
                      onClick={() => setLocked((s) => { const n = new Set(s); n.has(f.key) ? n.delete(f.key) : n.add(f.key); return n; })}
                      className={cn("inline-flex h-8 items-center gap-1 rounded-pill px-2.5 text-xs font-bold", isLocked ? "bg-deep text-snow" : "bg-ink-100 text-ink-700 hover:bg-ink-200")}
                    >
                      {isLocked ? <Lock aria-hidden className="size-3.5" /> : <LockOpen aria-hidden className="size-3.5" />}
                      {isLocked ? "Locked" : "Unlocked"}
                    </button>
                  ) : isLocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-600">
                      <Lock aria-hidden className="size-3.5" /> Set by organisation
                    </span>
                  ) : null}
                </div>
                {f.options ? (
                  // The visible label above names the setting; the select carries it as its accessible name.
                  <NativeSelect
                    label={f.label}
                    hideLabel
                    value={values[f.key] ?? ""}
                    isDisabled={disabled}
                    onChange={(next) => setValues((v) => ({ ...v, [f.key]: next }))}
                    options={[
                      ...(props.mode === "user" ? [{ value: "", label: `Organisation default (${orgLabel || "not set"})` }] : []),
                      ...f.options.map((o) => ({ value: String(o.value), label: o.label })),
                    ]}
                  />
                ) : (
                  <input
                    id={`wm-${f.key}`}
                    value={values[f.key]}
                    disabled={disabled}
                    placeholder={props.mode === "user" ? `Organisation default (${orgDefault || "not set"})` : undefined}
                    onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                    className="h-12 w-full rounded-sm border border-ink-400 bg-white px-3 outline-hidden focus:border-sky-500 disabled:bg-ink-100"
                  />
                )}
                {f.help ? <p className="mt-1 text-sm text-ink-600">{f.help}</p> : null}
              </div>
            );
          })}
        </div>
      </section>

      {props.mode === "org" ? (
        <section className="card grid gap-4 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Email signature</h2>
          <TextArea label="Signature template (HTML)" help="Placeholders: {name}, {title}, {phone}. Filled from each person's record in People." value={template} onChange={setTemplate} rows={6} />
          <div>
            <p className="text-sm font-semibold">Preview</p>
            {/* Staff-authored HTML: previewed in a sandboxed frame so no script can run. */}
            <iframe title="Signature preview" sandbox="" className="mt-2 h-36 w-full rounded-md border border-ink-200 bg-white" srcDoc={renderSignature(template, { name: "Aisha Rahman", title: "Visa Consultant", phone: "+971 4 000 0000" })} />
          </div>
          <div>
            <Button
              variant="secondary"
              size="sm"
              isPending={pending}
              onPress={() => start(async () => { const r = await applySignaturesToAll(); toast({ tone: r.ok ? "success" : "error", message: r.message }); })}
            >
              Apply to everyone&apos;s signature
            </Button>
            <p className="mt-1.5 text-sm text-ink-600">Save the template first. This overwrites individual signatures.</p>
          </div>
        </section>
      ) : (
        <section className="card grid gap-4 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Sender identity</h2>
          <TextField label="Sender name" value={idName} onChange={setIdName} help="Shown as From in sent mail." />
          <TextArea label="Signature (HTML)" value={idSig} onChange={setIdSig} rows={5} />
          <iframe title="Signature preview" sandbox="" className="h-32 w-full rounded-md border border-ink-200 bg-white" srcDoc={idSig} />
        </section>
      )}

      <div className="flex justify-end">
        <Button variant="primary" size="lg" isPending={pending} onPress={save}>
          Save webmail settings
        </Button>
      </div>
    </div>
  );
}
