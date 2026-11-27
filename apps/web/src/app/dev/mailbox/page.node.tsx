import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { devMailDir } from "@vizamore/mail";

export const dynamic = "force-dynamic";

/** Development only: emails written by MAIL_TRANSPORT=console, newest first. */
export default async function DevMailbox() {
  if (process.env.NODE_ENV === "production" || process.env.MAIL_TRANSPORT === "smtp") notFound();
  const dir = devMailDir();
  const files = (await readdir(dir).catch(() => [])).filter((f) => f.endsWith(".json")).sort().reverse().slice(0, 30);
  const mails = await Promise.all(files.map(async (f) => JSON.parse(await readFile(join(dir, f), "utf8")) as { id: string; at: string; to: string; subject: string; text: string; tag?: string }));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Dev mailbox</h1>
      <p className="mt-2 text-ink-600">Messages sent with MAIL_TRANSPORT=console. Not available in production.</p>
      <ul className="mt-8 space-y-4">
        {mails.map((m) => (
          <li key={m.id} className="rounded-lg border border-ink-200 bg-white p-5">
            <p className="font-data text-sm text-ink-600">
              {m.at} · {m.tag} · to {m.to}
            </p>
            <h2 className="mt-1 text-lg font-bold">{m.subject}</h2>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-[0.95rem] text-ink-800">{m.text}</pre>
          </li>
        ))}
      </ul>
    </main>
  );
}
