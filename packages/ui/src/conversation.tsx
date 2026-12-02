"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { FileUp, Info, X } from "./icons";
import { Button } from "./button";
import { cn } from "./cn";
import { useUiText } from "./ui-text";

export type ConversationMessage = {
  id: string;
  author: "CUSTOMER" | "STAFF";
  staffName: string | null;
  body: string;
  createdAt: string;
  attachments: { id: string; fileName: string; mime: string; size: number }[];
};

export type SendResult = { ok: true; message: ConversationMessage } | { ok: false; message: string };

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/**
 * One conversation between a customer and Vizamore staff, with shared files.
 * The app supplies the server actions (send, refresh) and the file URL, so the
 * same thread serves the customer account, the tracking page and the portal.
 */
export function Conversation({
  viewer,
  initial,
  send,
  refresh,
  fileUrl,
  emptyText,
  accept,
  help,
  maxFiles = 5,
  className,
  label: labelProp,
}: {
  viewer: "CUSTOMER" | "STAFF";
  initial: ConversationMessage[];
  send: (form: FormData) => Promise<SendResult>;
  /** Fetches the latest thread; polled every 20 s while the page is visible. */
  refresh?: () => Promise<ConversationMessage[]>;
  fileUrl: (attachmentId: string) => string;
  emptyText: string;
  accept: string;
  help: string;
  maxFiles?: number;
  className?: string;
  label?: string;
}) {
  const [messages, setMessages] = useState(initial);
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const uid = useId();
  const t = useUiText();
  const label = labelProp ?? t.messages;

  useEffect(() => setMessages(initial), [initial]);

  useEffect(() => {
    if (!refresh) return;
    const tick = () => {
      if (document.visibilityState === "visible") refresh().then(setMessages).catch(() => undefined);
    };
    const t = window.setInterval(tick, 20_000);
    return () => window.clearInterval(t);
  }, [refresh]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files, ...Array.from(list)].slice(0, maxFiles);
    if (files.length + list.length > maxFiles) setError(t.attachUpTo(maxFiles));
    else setError(null);
    setFiles(next);
    if (fileInput.current) fileInput.current.value = "";
  }

  function submit() {
    if (!body.trim() && !files.length) {
      setError(t.writeOrAttach);
      return;
    }
    const form = new FormData();
    form.set("body", body);
    for (const f of files) form.append("files", f);
    start(async () => {
      const res = await send(form);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setMessages((m) => [...m, res.message]);
      setBody("");
      setFiles([]);
      setError(null);
    });
  }

  return (
    <section aria-label={label} className={cn("flex flex-col", className)}>
      {messages.length ? (
        <ol ref={listRef} data-lenis-prevent className="vz-scroll max-h-[440px] space-y-3 overflow-y-auto overscroll-contain pe-1">
          {messages.map((m) => {
            const mine = m.author === viewer;
            const who = m.author === "STAFF" ? (m.staffName ? `${m.staffName.split(" ")[0]}, Vizamore` : "Vizamore") : viewer === "STAFF" ? t.customer : t.you;
            return (
              <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[85%] rounded-lg px-4 py-3", mine ? "rounded-ee-sm bg-sky-700 text-snow" : "rounded-es-sm bg-white text-deep shadow-sm")}>
                  <p className={cn("text-xs font-semibold", mine ? "text-sky-100" : "text-ink-600")}>
                    {mine ? t.you : who} · <span className="font-data">{when(m.createdAt)}</span>
                  </p>
                  {m.body ? <p className="mt-1 whitespace-pre-wrap break-words">{m.body}</p> : null}
                  {m.attachments.length ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {m.attachments.map((a) => (
                        <li key={a.id}>
                          <a
                            href={fileUrl(a.id)}
                            target="_blank"
                            rel="noopener"
                            className={cn(
                              "inline-flex max-w-full items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm font-semibold",
                              mine ? "bg-sky-800 text-snow hover:bg-sky-900" : "bg-sky-50 text-sky-900 hover:bg-sky-100",
                            )}
                          >
                            <FileUp aria-hidden className="size-4 shrink-0" />
                            <span className="truncate">{a.fileName}</span>
                            <span className="shrink-0 font-data text-xs opacity-80">{kb(a.size)}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="rounded-md bg-sky-50 px-4 py-3 text-sky-900">{emptyText}</p>
      )}

      <div className="mt-4 rounded-lg bg-white p-2 shadow-[inset_0_0_0_1px_rgba(10,30,43,0.1)] focus-within:shadow-[inset_0_0_0_2px_var(--color-sky-500)]">
        <label className="sr-only" htmlFor={`${uid}-body`}>
          {t.message}
        </label>
        <textarea
          id={`${uid}-body`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          }}
          rows={2}
          maxLength={5000}
          placeholder={viewer === "STAFF" ? t.writeToCustomer : t.writeToConsultant}
          className="block min-h-[60px] w-full resize-y bg-transparent px-2 py-1.5 text-base text-deep outline-hidden placeholder:text-ink-500"
        />
        {files.length ? (
          <ul className="flex flex-wrap gap-1.5 px-1 pb-2" aria-label={t.filesToSend}>
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="inline-flex max-w-full items-center gap-1.5 rounded-pill bg-sky-50 py-1 ps-3 pe-1 text-sm font-semibold text-sky-900">
                <span className="truncate">{f.name}</span>
                <span className="font-data text-xs opacity-80">{kb(f.size)}</span>
                <button
                  type="button"
                  onClick={() => setFiles((all) => all.filter((_, j) => j !== i))}
                  className="grid size-7 place-items-center rounded-full hover:bg-sky-100"
                  aria-label={t.removeFile(f.name)}
                >
                  <X aria-hidden className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex items-center justify-between gap-2">
          <input ref={fileInput} type="file" multiple accept={accept} className="sr-only" id={`${uid}-files`} onChange={(e) => addFiles(e.target.files)} />
          <label
            htmlFor={`${uid}-files`}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill px-3 font-bold text-sky-700 hover:bg-sky-50 has-[+input:focus-visible]:shadow-[var(--focus-ring)]"
          >
            <FileUp aria-hidden className="size-5" /> {t.attachFiles}
          </label>
          <Button variant="primary" isPending={pending} onPress={submit}>
            {t.send}
          </Button>
        </div>
      </div>
      <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-600">
        <Info aria-hidden className="mt-[3px] size-4 shrink-0 text-sky-600" />
        {help}
      </p>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-error">
          {error}
        </p>
      ) : null}
    </section>
  );
}
