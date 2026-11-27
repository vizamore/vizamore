import "server-only";
import { cookies, headers } from "next/headers";
import { CUSTOMER_COOKIE, CUSTOMER_SESSION_DAYS, getCustomerBySession } from "@vizamore/auth/sessions";

export async function currentCustomer() {
  const jar = await cookies();
  return getCustomerBySession(jar.get(CUSTOMER_COOKIE)?.value);
}

export async function setCustomerCookie(token: string, expiresAt: Date) {
  const jar = await cookies();
  jar.set(CUSTOMER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    maxAge: CUSTOMER_SESSION_DAYS * 86400,
  });
}

export async function clearCustomerCookie() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  jar.delete(CUSTOMER_COOKIE);
  return token;
}

/** Client IP, trusting X-Forwarded-For only behind our own nginx (TRUST_PROXY=1). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  if (process.env.TRUST_PROXY === "1") {
    const fwd = h.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (fwd) return fwd;
    const real = h.get("x-real-ip");
    if (real) return real;
  }
  return h.get("x-real-ip") ?? "local";
}

export async function userAgent() {
  return (await headers()).get("user-agent");
}
