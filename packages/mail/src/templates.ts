// Transactional email templates. Table layout and inline styles so they
// render in Outlook and Gmail alike. Brand colours from brand-kit/tokens; the accent
// font (Momo Trust Display) is never used in email (web fonts fail there and the brand rule says render
// it as an image instead, which these messages don't need).

const C = {
  ink: "#0A1E2B",
  muted: "#4E5F6C",
  subtle: "#5F717E",
  sky50: "#EEF7FB",
  sky200: "#B4DFEE",
  sky600: "#067EAA",
  sky700: "#07698E",
  coral: "#FD614B",
  white: "#FEFDFE",
  border: "#E3EAEF",
};

const FONT = `'Nunito','Segoe UI',Arial,sans-serif`;

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://vizamore.com").replace(/\/$/, "");
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(opts: { preheader: string; body: string }) {
  const logo = `${siteUrl()}/brand/vizamore-logo-primary-512.png`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vizamore</title></head>
<body style="margin:0;padding:0;background:${C.sky50};">
<span style="display:none!important;opacity:0;color:transparent;height:0;width:0;overflow:hidden">${esc(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.sky50};padding:32px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.white};border-radius:20px;border:1px solid ${C.border};">
    <tr><td style="padding:28px 32px 8px 32px;">
      <img src="${logo}" width="148" alt="Vizamore" style="display:block;border:0;height:auto;">
    </td></tr>
    <tr><td style="padding:8px 32px 32px 32px;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.ink};">
      ${opts.body}
    </td></tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
    <tr><td style="padding:20px 32px;font-family:${FONT};font-size:13px;line-height:1.5;color:${C.subtle};">
      Vizamore, Dubai, United Arab Emirates. You're getting this because of a request on <a href="${siteUrl()}" style="color:${C.sky700};">vizamore.com</a>.
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px 0;"><tr>
<td style="border-radius:999px;background:${C.sky600};">
<a href="${href}" style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:16px;font-weight:700;color:${C.white};text-decoration:none;border-radius:999px;">${esc(label)}</a>
</td></tr></table>`;
}

function refRow(label: string, value: string) {
  return `<tr><td style="padding:6px 0;font-family:${FONT};font-size:14px;color:${C.muted};width:140px;">${esc(label)}</td>
<td style="padding:6px 0;font-family:'Signika',${FONT};font-size:15px;font-weight:600;color:${C.ink};">${esc(value)}</td></tr>`;
}

export function otpEmail(opts: { code: string; name?: string | null; purpose: "signup" | "signin" }) {
  const hello = opts.name ? `Hi ${esc(opts.name.split(" ")[0]!)},` : "Hi,";
  const what = opts.purpose === "signup" ? "finish creating your Vizamore account" : "sign in to your Vizamore account";
  const subject = `${opts.code} is your Vizamore code`;
  const html = layout({
    preheader: `Your code is ${opts.code}. It expires in 10 minutes.`,
    body: `<p style="margin:0 0 12px 0;">${hello}</p>
<p style="margin:0 0 20px 0;">Use this code to ${what}. It works for 10 minutes.</p>
<p style="margin:0 0 20px 0;font-family:'Signika',${FONT};font-size:36px;font-weight:600;letter-spacing:0.18em;color:${C.ink};background:${C.sky50};border-radius:12px;padding:16px 20px;text-align:center;">${esc(opts.code)}</p>
<p style="margin:0;color:${C.muted};font-size:14px;">If you didn't ask for this, you can ignore this email. Nobody can use the code without access to your inbox.</p>`,
  });
  const text = `${opts.name ? `Hi ${opts.name.split(" ")[0]},` : "Hi,"}\n\nYour Vizamore code is ${opts.code}. Use it to ${what}. It works for 10 minutes.\n\nIf you didn't ask for this, ignore this email.`;
  return { subject, html, text };
}

export function welcomeEmail(opts: { name: string; refs: { ref: string; summary: string }[] }) {
  const first = opts.name.split(" ")[0]!;
  const track = `${siteUrl()}/account`;
  const rows = opts.refs.map((r) => refRow(r.ref, r.summary)).join("");
  const subject = opts.refs.length ? `We have your enquiry, ${first}` : `Your Vizamore account is ready`;
  const html = layout({
    preheader: "Track your enquiry from your Vizamore account.",
    body: `<p style="margin:0 0 12px 0;">Hi ${esc(first)},</p>
<p style="margin:0 0 16px 0;">Your account is ready. ${opts.refs.length ? "A consultant will call you shortly about this enquiry:" : "Send an enquiry any time and it will show up here."}</p>
${rows ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 8px 0;">${rows}</table>` : ""}
${button(track, "Track my enquiry")}
<p style="margin:16px 0 0 0;color:${C.muted};font-size:14px;">We'll email you when the status changes.</p>`,
  });
  const text = `Hi ${first},\n\nYour Vizamore account is ready.\n${opts.refs.map((r) => `${r.ref}: ${r.summary}`).join("\n")}\n\nTrack it at ${track}`;
  return { subject, html, text };
}

export function statusUpdateEmail(opts: {
  name: string;
  ref: string;
  summary: string;
  statusLabel: string;
  hint: string;
  message?: string | null;
  /** Where "See the details" goes: the account, or a tracking link for people without one. */
  url?: string;
}) {
  const first = opts.name.split(" ")[0] || "there";
  const track = opts.url ?? `${siteUrl()}/account`;
  const subject = `${opts.ref}: ${opts.statusLabel}`;
  const html = layout({
    preheader: `${opts.ref} is now "${opts.statusLabel}".`,
    body: `<p style="margin:0 0 12px 0;">Hi ${esc(first)},</p>
<p style="margin:0 0 16px 0;">There's an update on your enquiry.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px 0;">
${refRow("Reference", opts.ref)}${refRow("Enquiry", opts.summary)}${refRow("Status", opts.statusLabel)}
</table>
<p style="margin:0 0 12px 0;">${esc(opts.hint)}</p>
${opts.message ? `<p style="margin:0 0 12px 0;padding:14px 16px;background:${C.sky50};border-radius:12px;">${esc(opts.message).replace(/\n/g, "<br>")}</p>` : ""}
${button(track, "See the details")}`,
  });
  const text = `Hi ${first},\n\n${opts.ref} (${opts.summary}) is now: ${opts.statusLabel}.\n${opts.hint}\n${opts.message ? `\n${opts.message}\n` : ""}\nDetails: ${track}`;
  return { subject, html, text };
}

export function leadAlertEmail(opts: {
  ref: string;
  service: string;
  summary: string;
  phone: string;
  dates?: string;
  source: string;
  leadUrl: string;
}) {
  const subject = `New ${opts.service.toLowerCase()} enquiry ${opts.ref}: ${opts.summary}`;
  const html = layout({
    preheader: `${opts.summary}, ${opts.phone}`,
    body: `<p style="margin:0 0 16px 0;font-weight:700;font-size:18px;">New ${esc(opts.service.toLowerCase())} enquiry</p>
<table role="presentation" cellpadding="0" cellspacing="0">
${refRow("Reference", opts.ref)}${refRow("Enquiry", opts.summary)}${opts.dates ? refRow("Dates", opts.dates) : ""}${refRow("Phone", opts.phone)}${refRow("From page", opts.source)}
</table>
${button(opts.leadUrl, "Open in the portal")}`,
  });
  const text = `New ${opts.service} enquiry ${opts.ref}\n${opts.summary}\n${opts.dates ?? ""}\nPhone: ${opts.phone}\nFrom: ${opts.source}\n${opts.leadUrl}`;
  return { subject, html, text };
}

export function applicationReceivedEmail(opts: { name: string; title: string }) {
  const first = opts.name.split(" ")[0]!;
  const subject = `Thanks for applying: ${opts.title}`;
  const html = layout({
    preheader: `We received your application for ${opts.title}.`,
    body: `<p style="margin:0 0 12px 0;">Hi ${esc(first)},</p>
<p style="margin:0 0 12px 0;">Thanks for applying for <strong>${esc(opts.title)}</strong>. Our HR team reads every application and will contact you if your experience is a match.</p>
<p style="margin:0;color:${C.muted};font-size:14px;">You don't need to reply to this email.</p>`,
  });
  const text = `Hi ${first},\n\nThanks for applying for ${opts.title}. Our HR team reads every application and will contact you if your experience is a match.`;
  return { subject, html, text };
}

export function applicationAlertEmail(opts: { name: string; email: string; title: string; url: string }) {
  const subject = `New application: ${opts.title} from ${opts.name}`;
  const html = layout({
    preheader: `${opts.name} applied for ${opts.title}`,
    body: `<p style="margin:0 0 16px 0;font-weight:700;font-size:18px;">New job application</p>
<table role="presentation" cellpadding="0" cellspacing="0">${refRow("Role", opts.title)}${refRow("Name", opts.name)}${refRow("Email", opts.email)}</table>
${button(opts.url, "Review in the portal")}`,
  });
  const text = `New application for ${opts.title}\n${opts.name} <${opts.email}>\n${opts.url}`;
  return { subject, html, text };
}

/** Staff send this so a customer can follow an enquiry without an account. */
export function trackingLinkEmail(opts: { name?: string | null; ref: string; summary: string; url: string }) {
  const first = opts.name?.split(" ")[0];
  const subject = `Track ${opts.ref} online`;
  const html = layout({
    preheader: `Follow ${opts.ref} and message your consultant.`,
    body: `<p style="margin:0 0 12px 0;">${first ? `Hi ${esc(first)},` : "Hello,"}</p>
<p style="margin:0 0 16px 0;">Here's your private link to follow your enquiry. It shows each update from your consultant, and you can send them messages and documents from it.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px 0;">
${refRow("Reference", opts.ref)}${refRow("Enquiry", opts.summary)}
</table>
${button(opts.url, "Open my tracking page")}
<p style="margin:12px 0 0 0;font-size:14px;color:${C.muted};">Keep this link to yourself: anyone who has it can see this enquiry.</p>`,
  });
  const text = `${first ? `Hi ${first},` : "Hello,"}\n\nFollow ${opts.ref} (${opts.summary}) and message your consultant here:\n${opts.url}\n\nKeep this link to yourself: anyone who has it can see this enquiry.`;
  return { subject, html, text };
}

/** A consultant wrote to the customer. */
export function newMessageEmail(opts: { name?: string | null; ref?: string | null; from: string; preview: string; url: string; files: number }) {
  const first = opts.name?.split(" ")[0];
  const subject = opts.ref ? `New message about ${opts.ref}` : "New message from Vizamore";
  const extra = opts.files ? ` (${opts.files} file${opts.files === 1 ? "" : "s"} attached)` : "";
  const html = layout({
    preheader: `${opts.from}: ${opts.preview.slice(0, 90)}`,
    body: `<p style="margin:0 0 12px 0;">${first ? `Hi ${esc(first)},` : "Hello,"}</p>
<p style="margin:0 0 12px 0;">${esc(opts.from)} sent you a message${esc(extra)}:</p>
<p style="margin:0 0 12px 0;padding:14px 16px;background:${C.sky50};border-radius:12px;">${esc(opts.preview).replace(/\n/g, "<br>")}</p>
${button(opts.url, "Read and reply")}`,
  });
  const text = `${first ? `Hi ${first},` : "Hello,"}\n\n${opts.from} sent you a message${extra}:\n\n${opts.preview}\n\nRead and reply: ${opts.url}`;
  return { subject, html, text };
}

/** The customer wrote; tells the assigned consultant (or the sales inbox). */
export function customerMessageAlertEmail(opts: { customer: string; ref?: string | null; preview: string; url: string; files: number }) {
  const subject = opts.ref ? `${opts.customer} replied on ${opts.ref}` : `${opts.customer} sent a message`;
  const extra = opts.files ? ` with ${opts.files} file${opts.files === 1 ? "" : "s"}` : "";
  const html = layout({
    preheader: opts.preview.slice(0, 90),
    body: `<p style="margin:0 0 12px 0;">${esc(opts.customer)} wrote${esc(extra)}:</p>
<p style="margin:0 0 12px 0;padding:14px 16px;background:${C.sky50};border-radius:12px;">${esc(opts.preview).replace(/\n/g, "<br>")}</p>
${button(opts.url, "Open in the portal")}`,
  });
  const text = `${opts.customer} wrote${extra}:\n\n${opts.preview}\n\nOpen: ${opts.url}`;
  return { subject, html, text };
}
