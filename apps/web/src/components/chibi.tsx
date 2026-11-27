import { cn } from "@vizamore/ui";

/** Frame sizes from brand-kit/illustrations/chibi-travelers-3d/manifest.json. */
const FRAMES: Record<string, [number, number]> = {
  "006": [210, 312],
  "014": [252, 322],
  "018": [218, 324],
  "032": [218, 322],
  "034": [246, 304],
  "076": [370, 374],
  "085": [246, 324],
  "096": [288, 332],
};

/**
 * One of the brand's animated chibi travellers: a 16-frame strip stepped with
 * CSS. Decorative, so hidden from assistive tech. Stops under reduced motion.
 */
export function Chibi({ n, width = 140, className, delay = 0 }: { n: keyof typeof FRAMES; width?: number; className?: string; delay?: number }) {
  const [fw, fh] = FRAMES[n]!;
  return (
    <div aria-hidden className={cn("vz-sprite overflow-hidden", className)} style={{ width, height: Math.round((width * fh) / fw) }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/illustrations/chibi-${n}.webp`} alt="" loading="lazy" style={{ animationDelay: `${-delay}s` }} />
    </div>
  );
}
