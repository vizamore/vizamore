"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLang } from "@/i18n/client";
import { localePath } from "@/i18n/lang";

/** next/link that keeps the visitor in their language (/visas -> /ar/visas on Arabic pages). */
export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const lang = useLang();
  const to =
    typeof href === "string"
      ? localePath(href, lang)
      : href.pathname
        ? { ...href, pathname: localePath(href.pathname, lang) }
        : href;
  return <NextLink href={to} {...rest} />;
}
