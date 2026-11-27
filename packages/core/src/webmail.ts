// Roundcube settings the portal manages. Keys match Roundcube's own config
// option names so the vizamore Roundcube plugin can apply them directly with
// $rcmail->config->set($key, $value).

import { z } from "zod";

export const WEBMAIL_KEYS = [
  "language",
  "timezone",
  "date_format",
  "time_format",
  "htmleditor",
  "show_images",
  "reply_mode",
  "draft_autosave",
  "mail_pagesize",
  "layout",
  "refresh_interval",
  "default_font",
  "default_font_size",
  "mdn_requests",
  "prefer_html",
] as const;
export type WebmailKey = (typeof WEBMAIL_KEYS)[number];

export const webmailSettingsSchema = z.object({
  language: z.enum(["en_US", "en_GB", "ar_SA", "fr_FR", "de_DE", "hi_IN", "ur_PK", "ru_RU"]).optional(),
  timezone: z.string().max(64).optional(),
  date_format: z.enum(["Y-m-d", "d/m/Y", "m/d/Y", "d.m.Y", "j M Y"]).optional(),
  time_format: z.enum(["H:i", "g:i a"]).optional(),
  /** 0 never, 1 always, 2 on reply to HTML, 3 on forward or reply to HTML, 4 always except replies to plain text */
  htmleditor: z.coerce.number().int().min(0).max(4).optional(),
  /** 0 never, 1 from known senders, 3 trusted senders, 2 always */
  show_images: z.coerce.number().int().min(0).max(3).optional(),
  /** 0 bottom posting, 1 top posting, 2 top posting without indentation */
  reply_mode: z.coerce.number().int().min(-1).max(2).optional(),
  /** seconds, 0 disables */
  draft_autosave: z.coerce.number().int().min(0).max(3600).optional(),
  mail_pagesize: z.coerce.number().int().min(10).max(200).optional(),
  layout: z.enum(["widescreen", "desktop", "list"]).optional(),
  /** seconds */
  refresh_interval: z.coerce.number().int().min(0).max(3600).optional(),
  default_font: z.enum(["Arial", "Verdana", "Tahoma", "Georgia", "Times New Roman", "Courier New"]).optional(),
  default_font_size: z.enum(["10pt", "11pt", "12pt", "13pt", "14pt"]).optional(),
  /** 0 ask, 1 send automatically, 3 send to known senders, 2 ignore */
  mdn_requests: z.coerce.number().int().min(0).max(6).optional(),
  prefer_html: z.coerce.boolean().optional(),
});
export type WebmailSettings = z.infer<typeof webmailSettingsSchema>;

export const WEBMAIL_DEFAULTS: Required<WebmailSettings> = {
  language: "en_GB",
  timezone: "Asia/Dubai",
  date_format: "d/m/Y",
  time_format: "H:i",
  htmleditor: 1,
  show_images: 1,
  reply_mode: 1,
  draft_autosave: 120,
  mail_pagesize: 50,
  layout: "widescreen",
  refresh_interval: 60,
  default_font: "Verdana",
  default_font_size: "11pt",
  mdn_requests: 0,
  prefer_html: true,
};

export const WEBMAIL_FIELDS: { key: WebmailKey; label: string; help?: string; options?: { value: string | number; label: string }[] }[] = [
  { key: "language", label: "Language", options: [
    { value: "en_GB", label: "English (UK)" }, { value: "en_US", label: "English (US)" }, { value: "ar_SA", label: "Arabic" },
    { value: "fr_FR", label: "French" }, { value: "de_DE", label: "German" }, { value: "hi_IN", label: "Hindi" },
    { value: "ur_PK", label: "Urdu" }, { value: "ru_RU", label: "Russian" },
  ] },
  { key: "timezone", label: "Time zone", help: "IANA name, for example Asia/Dubai" },
  { key: "date_format", label: "Date format", options: [
    { value: "d/m/Y", label: "27/11/2026" }, { value: "Y-m-d", label: "2026-11-27" }, { value: "m/d/Y", label: "11/27/2026" },
    { value: "d.m.Y", label: "27.11.2026" }, { value: "j M Y", label: "27 Nov 2026" },
  ] },
  { key: "time_format", label: "Time format", options: [{ value: "H:i", label: "24-hour (14:30)" }, { value: "g:i a", label: "12-hour (2:30 pm)" }] },
  { key: "htmleditor", label: "Compose in HTML", options: [
    { value: 0, label: "Never" }, { value: 1, label: "Always" }, { value: 2, label: "When replying to HTML" },
    { value: 3, label: "When forwarding or replying to HTML" },
  ] },
  { key: "show_images", label: "Show remote images", options: [
    { value: 0, label: "Never" }, { value: 1, label: "From my contacts" }, { value: 3, label: "From trusted senders" }, { value: 2, label: "Always" },
  ] },
  { key: "reply_mode", label: "When replying", options: [
    { value: 1, label: "Start new message above the quote" }, { value: 0, label: "Start new message below the quote" },
    { value: 2, label: "Above the quote, no indentation" },
  ] },
  { key: "draft_autosave", label: "Save drafts every", options: [
    { value: 0, label: "Never" }, { value: 60, label: "1 minute" }, { value: 120, label: "2 minutes" }, { value: 300, label: "5 minutes" },
  ] },
  { key: "mail_pagesize", label: "Messages per page", options: [
    { value: 25, label: "25" }, { value: 50, label: "50" }, { value: 100, label: "100" }, { value: 200, label: "200" },
  ] },
  { key: "layout", label: "Mail layout", options: [
    { value: "widescreen", label: "Three columns" }, { value: "desktop", label: "Preview below list" }, { value: "list", label: "List only" },
  ] },
  { key: "refresh_interval", label: "Check for new mail every", options: [
    { value: 60, label: "1 minute" }, { value: 180, label: "3 minutes" }, { value: 300, label: "5 minutes" }, { value: 0, label: "Never" },
  ] },
  { key: "default_font", label: "Default font", options: ["Arial", "Verdana", "Tahoma", "Georgia", "Times New Roman", "Courier New"].map((f) => ({ value: f, label: f })) },
  { key: "default_font_size", label: "Default font size", options: ["10pt", "11pt", "12pt", "13pt", "14pt"].map((f) => ({ value: f, label: f })) },
  { key: "mdn_requests", label: "Read receipt requests", options: [
    { value: 0, label: "Ask me" }, { value: 1, label: "Send automatically" }, { value: 3, label: "Send to my contacts, ask otherwise" }, { value: 2, label: "Ignore" },
  ] },
  { key: "prefer_html", label: "Show HTML messages", options: [{ value: "true", label: "Yes" }, { value: "false", label: "Plain text only" }] },
];

export const DEFAULT_SIGNATURE_TEMPLATE = `<p style="font-family:Verdana,Arial,sans-serif;font-size:13px;color:#0A1E2B;margin:0">
<strong>{name}</strong><br>{title}<br>Vizamore · Dubai, UAE<br>{phone}<br><a href="https://vizamore.com" style="color:#07698E">vizamore.com</a>
</p>`;

export function renderSignature(template: string, vars: { name: string; title?: string | null; phone?: string | null }): string {
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
  return template
    .replaceAll("{name}", esc(vars.name))
    .replaceAll("{title}", esc(vars.title ?? ""))
    .replaceAll("{phone}", esc(vars.phone ?? ""))
    .replace(/<br>\s*<br>/g, "<br>");
}
