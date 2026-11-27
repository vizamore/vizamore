import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { BlobField } from "@vizamore/ui";
import { currentStaff } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await currentStaff()) redirect("/");
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <BlobField fixed />
      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-xl shadow-xl md:grid-cols-[1fr_1.1fr]">
        <div className="relative isolate hidden min-h-[520px] flex-col justify-between p-10 md:flex">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,var(--color-sky-50),var(--color-sky-200))]" aria-hidden />
          <Image src="/brand/vizamore-logo-primary.svg" alt="Vizamore" width={150} height={47} unoptimized priority />
          <div>
            <p className="text-[2.4rem] font-extrabold leading-[1.05] tracking-[-0.02em] text-deep">
              Good to see you <span className="font-script text-[1.15em] font-bold text-sky-600">again</span>
            </p>
            <p className="mt-3 max-w-[30ch] text-ink-800">The Vizamore staff portal: leads, customers, the website and company mail.</p>
          </div>
        </div>
        <div className="glass glass-strong p-6 sm:p-10">
          <Image src="/brand/vizamore-logo-primary.svg" alt="Vizamore" width={130} height={41} unoptimized className="mb-8 md:hidden" />
          <h1 className="text-3xl font-extrabold">Sign in</h1>
          <p className="mt-2 text-ink-600">Use your work email and portal password.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
