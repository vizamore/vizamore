import { NextResponse, type NextRequest } from "next/server";

// Languages: every page lives under app/[lang]. English keeps the bare URL
// (vizamore.com/visas is rewritten to /en/visas inside the server) and Arabic
// is served from /ar. Anyone typing /en/... is sent to the bare URL so each
// English page has one address. The static review build has no proxy (this
// file is *.node.ts), so there both languages carry a prefix.
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === "/ar" || pathname.startsWith("/ar/")) return NextResponse.next();
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    url.search = search;
    return NextResponse.redirect(url, 308);
  }
  const url = req.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Pages only: skip Next internals, route handlers, metadata files and anything with a file extension.
  matcher: ["/((?!_next/|files/|uploads/|api/|robots\\.txt|sitemap\\.xml|.*\\.[a-zA-Z0-9]+$).*)"],
};
