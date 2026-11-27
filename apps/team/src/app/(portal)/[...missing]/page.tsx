import { notFound } from "next/navigation";

// Unknown portal URLs get the portal's own 404 inside the shell (after the
// layout's sign-in check) instead of Next's bare default page.
export default function Missing() {
  notFound();
}
