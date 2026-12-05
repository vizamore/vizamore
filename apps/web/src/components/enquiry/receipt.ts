"use client";

// The enquiry confirmation as an image: drawn on a canvas in the browser and
// downloaded when someone closes the thank-you dialog without signing up, so
// they still keep their reference and what they asked for.
import type { Service } from "@vizamore/core";
import { countryLabel, formatDayL, formatRangeL } from "@/i18n/data";
import { tr, type Lang } from "@/i18n/lang";

export type ReceiptRow = { label: string; value: string };

/** Human-readable rows for what the visitor entered (from the form payload). */
export function receiptRows(payload: { service: Service } & Record<string, unknown>, lang: Lang = "en"): ReceiptRow[] {
  const v = (k: string) => String(payload[k] ?? "");
  const list = (k: string) => (Array.isArray(payload[k]) ? (payload[k] as string[]) : []);
  const place = (x: string) => (x.length === 2 || x === "schengen" ? countryLabel(x, lang) : x);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  const sep = lang === "ar" ? "، " : ", ";
  const range = (a: string, b: string) => formatRangeL(a, b, lang);
  switch (payload.service) {
    case "visa":
      return [
        { label: t("Visa for", "تأشيرة إلى"), value: place(v("destination")) },
        { label: t("Purpose", "الغرض"), value: v("purpose") === "business" ? t("Business", "عمل") : t("Tourist", "سياحة") },
      ];
    case "tour":
      return [
        { label: t("Destinations", "الوجهات"), value: list("destinations").map(place).join(sep) },
        { label: t("Travel dates", "تواريخ السفر"), value: range(v("dateFrom"), v("dateTo")) },
      ];
    case "flight":
      return [
        { label: t("Trip", "الرحلة"), value: v("tripType") === "return" ? t("Round trip", "ذهاب وعودة") : t("One way", "ذهاب فقط") },
        { label: t("From", "من"), value: v("from") },
        { label: t("To", "إلى"), value: v("to") },
        {
          label: v("tripType") === "return" ? t("Dates", "التواريخ") : t("Date", "التاريخ"),
          value: v("returnDate") ? range(v("departDate"), v("returnDate")) : formatDayL(v("departDate"), lang),
        },
      ];
    case "hotel":
      return [
        { label: t("Location", "الموقع"), value: v("location") },
        { label: t("Dates", "التواريخ"), value: range(v("checkIn"), v("checkOut")) },
        { label: t("Nights", "الليالي"), value: v("nights") },
      ];
    case "insurance":
      return [
        { label: t("Countries", "الدول"), value: list("countries").map(place).join(sep) },
        { label: t("Cover dates", "مدة التغطية"), value: range(v("dateFrom"), v("dateTo")) },
      ];
  }
}

const C = { ink: "#0a1e2b", ink700: "#36454f", ink600: "#4e5f6c", sky50: "#eef7fb", sky100: "#daeff6", sky200: "#b4dfee", sky600: "#067eaa", coral: "#fd614b", coral700: "#c34230", snow: "#fefdfe" };

function fontVar(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Draws the confirmation and downloads it as Vizamore-enquiry-<ref>.png. */
export async function downloadEnquiryReceipt(opts: { ref: string; summary: string; phone: string; rows: ReceiptRow[]; siteHost: string; lang?: Lang }) {
  const lang = opts.lang ?? "en";
  const ar = lang === "ar";
  const t = (en: string, arText: string) => tr(lang, en, arText);
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const sans = fontVar("--font-nunito", fontVar("--font-tajawal", "'Segoe UI', Arial, sans-serif"));
  const data = fontVar("--font-signika", sans);
  // The accent word: Momo Trust Display in English, Aref Ruqaa in Arabic.
  const script = ar ? fontVar("--font-ruqaa", "serif") : fontVar("--font-momo", "'Arial Black', sans-serif");
  const scriptFont = ar ? `700 76px ${script}` : `400 68px ${script}`;
  await Promise.all([`800 64px ${sans}`, `600 30px ${sans}`, `400 30px ${sans}`, `600 72px ${data}`, scriptFont].map((f) => document.fonts.load(f).catch(() => undefined)));

  // Sky ground and a white card
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, C.sky100);
  bg.addColorStop(1, C.sky200);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.shadowColor = "rgba(10,30,43,0.18)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 18;
  roundRect(ctx, 60, 60, W - 120, H - 120, 44);
  ctx.fillStyle = C.snow;
  ctx.fill();
  ctx.shadowColor = "transparent";

  const left = 120;
  const width = W - 240;
  let y = 130;
  // Arabic receipts read right to left: text starts at the right margin.
  const x0 = ar ? left + width : left;
  const fill = (text: string, x: number, yy: number) => {
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.textAlign = "start";
    ctx.fillText(text, x, yy);
  };

  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const logo = await loadImage(`${base}/brand/vizamore-logo-primary.svg`);
  if (logo) ctx.drawImage(logo, left, y, 247, 76);
  // Coral check
  ctx.fillStyle = C.coral;
  ctx.beginPath();
  ctx.arc(W - 160, y + 38, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(W - 178, y + 39);
  ctx.lineTo(W - 165, y + 52);
  ctx.lineTo(W - 140, y + 25);
  ctx.stroke();
  y += 170;

  // Title: "Enquiry" + the accent word "Received"
  ctx.fillStyle = C.ink;
  ctx.font = `800 64px ${sans}`;
  ctx.textBaseline = "alphabetic";
  const word1 = t("Enquiry", "تم استلام");
  fill(word1, x0, y);
  const tw = ctx.measureText(word1 + " ").width;
  ctx.fillStyle = C.coral700;
  ctx.font = scriptFont;
  fill(t("Received", "طلبك"), ar ? x0 - tw : x0 + tw, y);
  y += 60;

  ctx.fillStyle = C.ink700;
  ctx.font = `400 30px ${sans}`;
  for (const line of wrap(ctx, t(`Thanks. A consultant in Dubai will call you on ${opts.phone}.`, `شكرًا لك. سيتصل بك مستشار في دبي على ${opts.phone}.`), width)) {
    fill(line, x0, y);
    y += 44;
  }
  y += 26;

  // Reference plate
  roundRect(ctx, left, y, width, 170, 24);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.fillStyle = C.sky100;
  ctx.font = `600 26px ${sans}`;
  fill(t("Your reference", "رقمك المرجعي"), ar ? x0 - 40 : x0 + 40, y + 56);
  ctx.fillStyle = C.snow;
  ctx.font = `600 72px ${data}`;
  ctx.direction = "ltr";
  ctx.textAlign = ar ? "right" : "left";
  ctx.fillText(opts.ref.split("").join(" "), ar ? x0 - 40 : x0 + 40, y + 136);
  y += 230;

  // What they asked for
  ctx.fillStyle = C.ink;
  ctx.font = `800 34px ${sans}`;
  for (const line of wrap(ctx, opts.summary, width)) {
    fill(line, x0, y);
    y += 46;
  }
  y += 14;
  const rows = [...opts.rows, { label: t("Phone", "الهاتف"), value: opts.phone }];
  for (const r of rows) {
    ctx.fillStyle = C.ink600;
    ctx.font = `600 24px ${sans}`;
    fill(ar ? r.label : r.label.toUpperCase(), x0, y);
    y += 40;
    ctx.fillStyle = C.ink;
    ctx.font = `600 32px ${sans}`;
    for (const line of wrap(ctx, r.value || "-", width).slice(0, 2)) {
      fill(line, x0, y);
      y += 42;
    }
    y += 18;
    if (y > H - 260) break;
  }

  // Footer
  const footY = H - 200;
  ctx.strokeStyle = "rgba(10,30,43,0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, footY - 40);
  ctx.lineTo(left + width, footY - 40);
  ctx.stroke();
  ctx.fillStyle = C.ink700;
  ctx.font = `400 26px ${sans}`;
  let fy = footY;
  for (const line of wrap(ctx, t(`Track it any time at ${opts.siteHost}/track with this reference and your phone number.`, `تابع طلبك في أي وقت على ${opts.siteHost}/ar/track بهذا الرقم المرجعي ورقم هاتفك.`), width)) {
    fill(line, x0, fy);
    fy += 38;
  }
  ctx.fillStyle = C.ink600;
  ctx.font = `400 22px ${data}`;
  const sent = new Date().toLocaleString(ar ? "ar-AE-u-nu-latn" : "en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
  fill(t(`Sent ${sent} (Dubai time)`, `أُرسل ${sent} (بتوقيت دبي)`), x0, fy + 8);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Vizamore-enquiry-${opts.ref}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
