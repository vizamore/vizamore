// Languages of the public site. English lives at the bare URL (vizamore.com/visas),
// Arabic under /ar (vizamore.com/ar/visas). Every route sits in app/[lang]; on the
// live site src/proxy.node.ts rewrites bare paths to /en internally. The static
// review build has no proxy, so there both languages carry a prefix.

export const LANGS = ["en", "ar"] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (v: unknown): v is Lang => v === "en" || v === "ar";
export const toLang = (v: unknown): Lang => (v === "ar" ? "ar" : "en");
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");
export const htmlLangOf = (lang: Lang) => (lang === "ar" ? "ar-AE" : "en-AE");
/** Locale for Intl and React Aria. Arabic keeps Western digits, as most UAE sites do. */
export const intlLocale = (lang: Lang) => (lang === "ar" ? "ar-AE-u-nu-latn" : "en-AE");

/** The string for a language: tr(lang, "Visas", "التأشيرات"). */
export function tr<T>(lang: Lang, en: T, ar: T): T {
  return lang === "ar" ? ar : en;
}

const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
const NOT_PAGES = /^\/(images|brand|chibi|files|uploads|fonts|_next)(\/|$)|\.[a-z0-9]{2,5}$/i;

/** A path without its language prefix: /ar/visas -> /visas. */
export function stripLang(path: string): string {
  const m = path.match(/^\/(en|ar)(?=[/?#]|$)/);
  if (!m) return path;
  const rest = path.slice(m[0].length);
  return rest === "" ? "/" : rest.startsWith("/") ? rest : `/${rest}`;
}

/** Internal page path in a language. Assets, files and external links pass through. */
export function localePath(href: string, lang: Lang): string {
  if (!href.startsWith("/") || href.startsWith("//") || NOT_PAGES.test(href.split(/[?#]/)[0]!)) return href;
  const bare = stripLang(href);
  const prefix = lang === "ar" ? "/ar" : DEMO ? "/en" : "";
  if (!prefix) return bare;
  if (bare === "/") return prefix;
  if (bare.startsWith("/?") || bare.startsWith("/#")) return prefix + bare.slice(1);
  return prefix + bare;
}

/** The language of a page from its route params. */
export async function langOf(params: Promise<{ lang: string }>): Promise<Lang> {
  return toLang((await params).lang);
}
