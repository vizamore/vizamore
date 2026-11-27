import Link from "next/link";
import { buttonClass } from "@vizamore/ui";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-lg p-8 text-center">
      <h1 className="text-2xl font-extrabold">This page doesn&apos;t exist, or your role can&apos;t open it</h1>
      <p className="mt-2 text-ink-600">If you need access, ask an admin to change your role.</p>
      <Link href="/" className={buttonClass("primary", "md", "mt-6")}>
        Back to overview
      </Link>
    </div>
  );
}
