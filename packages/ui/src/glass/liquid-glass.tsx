"use client";

// Liquid glass with real refraction, after kube.io/blog/liquid-glass-css-svg.
//
// A rounded shape is treated as a slab of glass (refractive index 1.5) whose
// edge curves down like a convex squircle. For each distance from the border
// we follow a straight-down ray through that surface with Snell's law and
// measure how far it bends. Those offsets are written into a displacement map
// (red = x, green = y, 128 = no shift) and fed to an SVG feDisplacementMap,
// which runs as the element's backdrop-filter. The flat middle stays sharp and
// readable; only the bezel bends what's behind it.
//
// SVG filters in backdrop-filter only render in Chromium. Everywhere else, and
// under prefers-reduced-transparency, the element keeps the CSS glass from
// `.liquid-glass` (blur, tint, specular rim and shadows) without refraction.

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { motion, type Transition } from "motion/react";
import { cn } from "../cn";

type Optics = {
  /** Width of the curved rim, px. Defaults to 40% of the corner radius, 8 to 18 px. */
  bezel?: number;
  /** Height of the glass at the end of the bezel, px. Taller glass bends more. */
  thickness?: number;
  /** Background blur inside the glass, px. */
  blur?: number;
  /** Strength multiplier for the displacement (0 to 2). */
  refraction?: number;
  /** Colour split at the rim: blue bends a little further than red, like real glass. 0 turns it off. */
  dispersion?: number;
};

const N_GLASS = 1.5;
const SAMPLES = 128;
const squircle = (x: number) => Math.pow(1 - Math.pow(1 - x, 4), 0.25);

/** Displacement (px) across the bezel, from the outer edge (0) to the flat top (1). */
function profile(bezel: number, thickness: number) {
  const out = new Float32Array(SAMPLES);
  const d = 0.001;
  for (let i = 0; i < SAMPLES; i++) {
    const x = (i + 0.5) / SAMPLES;
    const slope = ((squircle(Math.min(1, x + d)) - squircle(Math.max(0, x - d))) / (2 * d)) * (thickness / bezel);
    const incidence = Math.atan(slope);
    const refracted = Math.asin(Math.sin(incidence) / N_GLASS);
    out[i] = Math.tan(incidence - refracted) * squircle(x) * thickness;
  }
  return out;
}

type MapResult = { url: string; scale: number; w: number; h: number };
const cache = new Map<string, MapResult>();

function buildMap(w: number, h: number, radius: number, o: Required<Omit<Optics, "dispersion">>): MapResult | null {
  w = Math.round(w);
  h = Math.round(h);
  if (w < 4 || h < 4) return null;
  const r = Math.min(radius, w / 2, h / 2);
  const bezel = Math.min(o.bezel, r, w / 2, h / 2);
  const key = [w, h, r, bezel, o.thickness, o.refraction].join(":");
  const hit = cache.get(key);
  if (hit) return hit;

  const prof = profile(bezel, o.thickness);
  let max = 0;
  for (const v of prof) max = Math.max(max, v);
  if (max <= 0) return null;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(w, h);
  const hw = w / 2;
  const hh = h / 2;
  const cx = hw - r;
  const cy = hh - r;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hw;
      const py = y + 0.5 - hh;
      // Signed distance to the rounded rectangle and its outward normal.
      const qx = Math.abs(px) - cx;
      const qy = Math.abs(py) - cy;
      let nx: number, ny: number, sdf: number;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy);
        sdf = len - r;
        nx = (qx / len) * Math.sign(px);
        ny = (qy / len) * Math.sign(py);
      } else if (qx > qy) {
        sdf = qx - r;
        nx = Math.sign(px);
        ny = 0;
      } else {
        sdf = qy - r;
        nx = 0;
        ny = Math.sign(py);
      }
      const depth = -sdf; // distance in from the border
      const i = (y * w + x) * 4;
      let dx = 0;
      let dy = 0;
      if (depth > 0 && depth < bezel) {
        const mag = prof[Math.min(SAMPLES - 1, Math.floor((depth / bezel) * SAMPLES))]! / max;
        // Convex glass pulls the view inwards: sample towards the centre.
        dx = -nx * mag;
        dy = -ny * mag;
      }
      img.data[i] = 128 + dx * 127;
      img.data[i + 1] = 128 + dy * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // feDisplacementMap shifts by scale * (channel - 0.5), so a full channel is half the scale.
  const result = { url: canvas.toDataURL(), scale: 2 * max * o.refraction, w, h };
  cache.set(key, result);
  return result;
}

let support: boolean | null = null;
/** Chromium renders SVG filters in backdrop-filter; others would show nothing. */
export function canRefract() {
  if (support !== null) return support;
  if (typeof window === "undefined") return false;
  const reduced = window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches;
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  const chromium = brands ? brands.some((b) => /Chromium/i.test(b.brand)) : /Chrome\/\d+/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
  support = Boolean(chromium && !reduced);
  return support;
}

/**
 * Measures an element and returns a backdrop-filter that refracts through it.
 * Render `svg` anywhere inside the element; spread `style` on the element.
 */
export function useLiquidRefraction<T extends HTMLElement>(optics: Optics = {}) {
  const ref = useRef<T>(null);
  const id = `lg${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [map, setMap] = useState<MapResult | null>(null);
  const { bezel, thickness, blur = 1, refraction = 1.35, dispersion = 0.1 } = optics;

  useEffect(() => {
    const el = ref.current;
    if (!el || !canRefract()) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        const r = Math.min(radius, w / 2, h / 2);
        const b = bezel ?? Math.max(10, Math.min(26, r * 0.55 + 6));
        setMap(buildMap(w, h, r, { bezel: b, thickness: thickness ?? b * 2.2, blur, refraction }));
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [bezel, thickness, blur, refraction]);

  const style: CSSProperties | undefined = map
    ? { backdropFilter: `url(#${id}) saturate(180%) brightness(1.06)`, WebkitBackdropFilter: `url(#${id}) saturate(180%) brightness(1.06)` }
    : undefined;
  // The filter lives at the end of <body> so it never sits inside lists or buttons.
  // With dispersion on, red, green and blue are displaced by slightly different
  // amounts and screened back together, which leaves a faint rainbow at the rim.
  const channel = (c: 0 | 1 | 2) => {
    const m = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0];
    m[c * 6] = 1;
    return m.join(" ");
  };
  const svg = map
    ? createPortal(
        <svg aria-hidden width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} colorInterpolationFilters="sRGB">
          <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse">
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="map" />
            {dispersion > 0 ? (
              <>
                {([0, 1, 2] as const).map((c) => (
                  <feDisplacementMap key={c} in="soft" in2="map" scale={map.scale * (1 + dispersion * c)} xChannelSelector="R" yChannelSelector="G" result={`d${c}`} />
                ))}
                {([0, 1, 2] as const).map((c) => (
                  <feColorMatrix key={c} in={`d${c}`} type="matrix" values={channel(c)} result={`c${c}`} />
                ))}
                <feBlend in="c0" in2="c1" mode="screen" result="rg" />
                <feBlend in="rg" in2="c2" mode="screen" />
              </>
            ) : (
              <feDisplacementMap in="soft" in2="map" scale={map.scale} xChannelSelector="R" yChannelSelector="G" />
            )}
          </filter>
        </svg>,
        document.body,
      )
    : null;
  return { ref, style, svg, refracting: Boolean(map) };
}

/** Apple-like spring: settles quickly with one soft overshoot. */
export const springBounce: Transition = { type: "spring", bounce: 0.3, visualDuration: 0.42 };

type PillProps = {
  layoutId: string;
  tone?: "light" | "dark";
  className?: string;
  transition?: Transition;
  optics?: Optics;
};

/**
 * The sliding "selected" pill behind tabs, segmented controls and nav items.
 * Refracts what's behind it where the browser allows; glassy rim and shadow everywhere.
 */
export const LiquidPill = forwardRef<HTMLSpanElement, PillProps>(function LiquidPill({ layoutId, tone = "light", className, transition = springBounce, optics }, outer) {
  const { ref, style, svg } = useLiquidRefraction<HTMLSpanElement>(optics);
  useImperativeHandle(outer, () => ref.current as HTMLSpanElement);
  return (
    <motion.span
      ref={ref}
      layoutId={layoutId}
      transition={transition}
      aria-hidden
      style={style}
      className={cn("liquid-glass absolute inset-0 rounded-pill", tone === "dark" && "liquid-glass-dark", className)}
    >
      {svg}
    </motion.span>
  );
});

/** A static liquid-glass surface (bars, docks). Children sit above the glass. */
export function LiquidSurface({ as: Tag = "div", className, children, optics, ...rest }: { as?: "div" | "ul" | "span"; className?: string; children?: ReactNode; optics?: Optics } & Record<string, unknown>) {
  const { ref, style, svg } = useLiquidRefraction<HTMLElement>(optics);
  const El = Tag as "div";
  return (
    <El ref={ref as Ref<HTMLDivElement>} style={style} className={cn("liquid-glass", className)} {...rest}>
      {svg}
      {children}
    </El>
  );
}
