"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { I18nProvider } from "react-aria-components";
import { UiTextProvider } from "@vizamore/ui";
import { intlLocale, localePath, stripLang, type Lang } from "./lang";
import { uiText } from "./ui-text";

const LangCtx = createContext<Lang>("en");

/** Language for every client component below it, plus React Aria's locale (dates, RTL). */
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <LangCtx.Provider value={lang}>
      <I18nProvider locale={intlLocale(lang)}>
        <UiTextProvider text={uiText(lang)}>{children}</UiTextProvider>
      </I18nProvider>
    </LangCtx.Provider>
  );
}

export const useLang = () => useContext(LangCtx);

/** tr("Visas", "التأشيرات") in the current language. */
export function useTr() {
  const lang = useLang();
  return useCallback(<T,>(en: T, ar: T): T => (lang === "ar" ? ar : en), [lang]);
}

/** Inline text in the current language; works inside server components too. */
export function T({ en, ar }: { en: ReactNode; ar: ReactNode }) {
  return <>{useLang() === "ar" ? ar : en}</>;
}

/** The current path without its language prefix (for active states). */
export function useBarePath() {
  return stripLang(usePathname() ?? "/");
}

/** Turns /visas into /ar/visas when the page is Arabic. */
export function useLocalePath() {
  const lang = useLang();
  return useCallback((href: string) => localePath(href, lang), [lang]);
}
