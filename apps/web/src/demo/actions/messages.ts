// Review build stand-in for lib/actions/messages.ts. Files are listed by name
// only (nothing leaves the browser) and a consultant reply is simulated.
import { load, save, scheduleReply, uid, type DemoMessage } from "@/demo/store";

export type ThreadScope = { kind: "lead"; leadId: string; token?: string } | { kind: "profile" };
type PostResult = { ok: true; message: DemoMessage } | { ok: false; message: string };

const keyOf = (scope: ThreadScope) => (scope.kind === "lead" ? `lead:${scope.leadId}` : "profile");

export async function sendCustomerMessage(scope: ThreadScope, form: FormData): Promise<PostResult> {
  const body = String(form.get("body") ?? "").trim();
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!body && !files.length) return { ok: false, message: "Write a message or attach a file." };
  const s = load();
  const message: DemoMessage = {
    id: uid(),
    author: "CUSTOMER",
    staffName: null,
    body,
    createdAt: new Date().toISOString(),
    attachments: files.map((f) => ({ id: uid(), fileName: f.name, mime: f.type, size: f.size })),
  };
  const key = keyOf(scope);
  s.threads[key] = [...(s.threads[key] ?? []), message];
  save(s);
  scheduleReply(key, s.customer?.name.split(" ")[0] ?? null);
  return { ok: true, message };
}

export async function fetchCustomerThread(scope: ThreadScope): Promise<DemoMessage[]> {
  return load().threads[keyOf(scope)] ?? [];
}
