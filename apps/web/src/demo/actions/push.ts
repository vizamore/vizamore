// Review build stand-in for lib/actions/push.ts: there is no push server.
export async function savePushSubscription(_raw: unknown): Promise<{ ok: boolean }> {
  return { ok: true };
}
export async function removePushSubscription(_endpoint: string): Promise<void> {}
