import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import nodemailer, { type Transporter } from "nodemailer";
import { devMailDir, ensureMailEnv } from "./paths";

export type OutboundMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Short label for logs and the dev mailbox, e.g. "otp" */
  tag?: string;
};

let transporter: Transporter | undefined;

function smtp(): Transporter {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "127.0.0.1",
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    requireTLS: process.env.SMTP_SECURE !== "true",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD || "" } : undefined,
    // iRedMail's certificate is for mail.vizamore.com; connecting to 127.0.0.1
    // needs the name for verification.
    tls: { servername: process.env.SMTP_TLS_SERVERNAME || "mail.vizamore.com" },
  });
  return transporter;
}

/**
 * Sends a transactional email. In development (MAIL_TRANSPORT=console) the
 * message is written to DEV_MAIL_DIR as JSON and summarised in the terminal,
 * so OTP codes can be read without a mail server.
 */
export async function sendMail(msg: OutboundMessage): Promise<{ id: string }> {
  ensureMailEnv();
  const mode = process.env.MAIL_TRANSPORT || "console";
  const from = process.env.MAIL_FROM || "Vizamore <noreply@vizamore.com>";
  const replyTo = msg.replyTo ?? process.env.MAIL_REPLY_TO;

  if (mode === "smtp") {
    const info = await smtp().sendMail({ from, to: msg.to, subject: msg.subject, html: msg.html, text: msg.text, replyTo });
    return { id: info.messageId };
  }

  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const dir = devMailDir();
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, `${id}.json`),
    JSON.stringify({ id, at: new Date().toISOString(), from, replyTo, ...msg }, null, 2),
  );
  console.log(`[mail:${msg.tag ?? "message"}] to=${msg.to} subject="${msg.subject}"\n${msg.text.split("\n").slice(0, 6).join("\n")}`);
  return { id };
}
