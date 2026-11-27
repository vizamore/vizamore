// Review build stand-in for lib/session.ts. Pages are rendered at build time
// with nobody signed in; the browser-side demo store decides the rest.
export async function currentCustomer(): Promise<null> {
  return null;
}
export async function setCustomerCookie(_token: string, _expiresAt: Date) {}
export async function clearCustomerCookie() {}
export async function clientIp(): Promise<string> {
  return "0.0.0.0";
}
export async function userAgent(): Promise<string | null> {
  return null;
}
