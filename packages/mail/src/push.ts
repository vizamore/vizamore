// Web push to installed or subscribed customer devices. Optional: without VAPID
// keys in the environment nothing is sent and nothing fails.
import webpush from "web-push";
import { ensureMailEnv } from "./paths";

export type PushPayload = { title: string; body: string; url: string; tag?: string };

let configured: boolean | null = null;
function ready(): boolean {
  if (configured !== null) return configured;
  ensureMailEnv();
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:hello@vizamore.com";
  configured = !!(pub && priv);
  if (configured) webpush.setVapidDetails(subject, pub!, priv!);
  return configured;
}

/**
 * Sends one notification to each subscription. Returns the endpoints the push
 * service says are gone (404/410) so the caller can delete them.
 */
export async function sendPush(subs: { endpoint: string; p256dh: string; auth: string }[], payload: PushPayload): Promise<string[]> {
  if (!subs.length || !ready()) return [];
  const gone: string[] = [];
  await Promise.all(
    subs.map((s) =>
      webpush
        .sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 60 * 60 * 24 })
        .catch((err: { statusCode?: number }) => {
          if (err?.statusCode === 404 || err?.statusCode === 410) gone.push(s.endpoint);
        }),
    ),
  );
  return gone;
}
