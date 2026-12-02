import { notFound } from "next/navigation";

// Any URL no other route matches lands here, so the branded 404 renders inside
// the site layout instead of Next's bare default page. Static routes, metadata
// routes and files in /public all match before a catch-all.
// The review build has no server to catch unknown paths; its host serves the 404 page.
export const generateStaticParams = process.env.NEXT_PUBLIC_DEMO === "1" ? async () => [{ missing: ["404"] }] : undefined;

export default function Missing() {
  notFound();
}
