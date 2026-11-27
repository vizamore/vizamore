"use client";

// The enquiry confirmation as an image: drawn on a canvas in the browser and
// downloaded when someone closes the thank-you dialog without signing up, so
// they still keep their reference and what they asked for.
import { destinationLabel, formatDay, formatRange, type Service } from "@vizamore/core";

export type ReceiptRow = { label: string; value: string };

const place = (v: string) => (v.length === 2 || v === "schengen" ? destinationLabel(v) : v);

/** Human-readable rows for what the visitor entered (from the form payload). */
export function receiptRows(payload: { service: Service } & Record<string, unknown>): ReceiptRow[] {
  const v = (k: string) => String(payload[k] ?? "");
  const list = (k: string) => (Array.isArray(payload[k]) ? (payload[k] as string[]) : []);
  switch (payload.service) {
    case "visa":
      return [
        { label: "Visa for", value: place(v("destination")) },
        { label: "Purpose", value: v("purpose") === "business" ? "Business" : "Tourist" },
      ];
    case "tour":
      return [
        { label: "Destinations", value: list("destinations").map(place).join(", ") },
        { label: "Travel dates", value: formatRange(v("dateFrom"), v("dateTo")) },
      ];
    case "flight":
      return [
        { label: "Trip", value: v("tripType") === "return" ? "Round trip" : "One way" },
        { label: "From", value: v("from") },
        { label: "To", value: v("to") },
        { label: v("tripType") === "return" ? "Dates" : "Date", value: v("returnDate") ? formatRange(v("departDate"), v("returnDate")) : formatDay(v("departDate")) },
      ];
    case "hotel":
      return [
        { label: "Location", value: v("location") },
        { label: "Dates", value: formatRange(v("checkIn"), v("checkOut")) },
        { label: "Nights", value: v("nights") },
      ];
    case "insurance":
      return [
        { label: "Countries", value: list("countries").map(place).join(", ") },
        { label: "Cover dates", value: formatRange(v("dateFrom"), v("dateTo")) },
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
export async function downloadEnquiryReceipt(opts: { ref: string; summary: string; phone: string; rows: ReceiptRow[]; siteHost: string }) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const sans = fontVar("--font-nunito", "'Segoe UI', Arial, sans-serif");
  const data = fontVar("--font-signika", sans);
  const script = fontVar("--font-charm", "cursive");
  await Promise.all([`800 64px ${sans}`, `600 30px ${sans}`, `400 30px ${sans}`, `600 72px ${data}`, `700 76px ${script}`].map((f) => document.fonts.load(f).catch(() => undefined)));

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

  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const logo = await loadImage(`${base}/brand/vizamore-logo-primary.svg`);
  if (logo) ctx.drawImage(logo, left, y, 240, 76);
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

  // Title: "Enquiry" + Charm "Received"
  ctx.fillStyle = C.ink;
  ctx.font = `800 64px ${sans}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Enquiry", left, y);
  const tw = ctx.measureText("Enquiry ").width;
  ctx.fillStyle = C.coral700;
  ctx.font = `700 76px ${script}`;
  ctx.fillText("Received", left + tw, y);
  y += 60;

  ctx.fillStyle = C.ink700;
  ctx.font = `400 30px ${sans}`;
  for (const line of wrap(ctx, `Thanks. A consultant in Dubai will call you on ${opts.phone}.`, width)) {
    ctx.fillText(line, left, y);
    y += 44;
  }
  y += 26;

  // Reference plate
  roundRect(ctx, left, y, width, 170, 24);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.fillStyle = C.sky100;
  ctx.font = `600 26px ${sans}`;
  ctx.fillText("Your reference", left + 40, y + 56);
  ctx.fillStyle = C.snow;
  ctx.font = `600 72px ${data}`;
  ctx.fillText(opts.ref.split("").join(" "), left + 40, y + 136);
  y += 230;

  // What they asked for
  ctx.fillStyle = C.ink;
  ctx.font = `800 34px ${sans}`;
  for (const line of wrap(ctx, opts.summary, width)) {
    ctx.fillText(line, left, y);
    y += 46;
  }
  y += 14;
  const rows = [...opts.rows, { label: "Phone", value: opts.phone }];
  for (const r of rows) {
    ctx.fillStyle = C.ink600;
    ctx.font = `600 24px ${sans}`;
    ctx.fillText(r.label.toUpperCase(), left, y);
    y += 40;
    ctx.fillStyle = C.ink;
    ctx.font = `600 32px ${sans}`;
    for (const line of wrap(ctx, r.value || "-", width).slice(0, 2)) {
      ctx.fillText(line, left, y);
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
  for (const line of wrap(ctx, `Track it any time at ${opts.siteHost}/track with this reference and your phone number.`, width)) {
    ctx.fillText(line, left, fy);
    fy += 38;
  }
  ctx.fillStyle = C.ink600;
  ctx.font = `400 22px ${data}`;
  const sent = new Date().toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
  ctx.fillText(`Sent ${sent} (Dubai time)`, left, fy + 8);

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
